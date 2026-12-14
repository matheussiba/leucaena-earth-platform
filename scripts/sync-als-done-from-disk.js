/**
 * Scan finished ALS product folders and mark lidar_proc=1 on leucaena.earth.
 *
 * Default roots (under --root): Fehidro, Lote04, Voo22
 * Layout expected:
 *   ROOT/<campaign>/<bloco>/<TILE_ID>/.../_INFO_summary_processing.csv
 *
 * Usage:
 *   set ALS_MACHINE_TOKEN=...
 *   node scripts/sync-als-done-from-disk.js
 *   node scripts/sync-als-done-from-disk.js --dry-run
 *   node scripts/sync-als-done-from-disk.js --root O:/ALS_IGC --campaigns Fehidro,Lote04,Voo22
 *
 * Env:
 *   ALS_MACHINE_TOKEN (required unless --dry-run)
 *   ALS_API_URL (default https://leucaena.earth)
 */
const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const out = {
    root: 'O:/ALS_IGC',
    campaigns: ['Fehidro', 'Lote04', 'Voo22'],
    dryRun: false,
    requireInfo: true,
    batchSize: 100,
    apiUrl: process.env.ALS_API_URL || 'https://leucaena.earth',
    hostname: require('os').hostname() || 'sync-disk',
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--no-require-info') out.requireInfo = false;
    else if (a === '--root') out.root = argv[++i];
    else if (a === '--campaigns') out.campaigns = String(argv[++i]).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--batch-size') out.batchSize = Math.max(1, Math.min(200, Number(argv[++i]) || 100));
    else if (a === '--api-url') out.apiUrl = argv[++i];
    else if (a === '--hostname') out.hostname = argv[++i];
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

function looksLikeTileId(name) {
  // e.g. SF-23-Y-C-V-2-NE-C-III-4 or SE-22-Z-C-V-3-NE-F-II
  return /^[A-Z]{2}-\d{2}-[A-Z]-[A-Z]-[A-ZIVX]+-\d+/i.test(name);
}

function hasInfoMarker(tileDir) {
  const stack = [tileDir];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isFile() && /_INFO_summary_processing\.csv$/i.test(ent.name)) return true;
      if (ent.isDirectory()) stack.push(full);
    }
  }
  return false;
}

function scanCampaign(root, campaign, requireInfo) {
  const campaignDir = path.join(root, campaign);
  const found = [];
  const skipped = [];
  if (!fs.existsSync(campaignDir)) {
    return { found, skipped: [{ reason: 'campaign_missing', path: campaignDir }] };
  }
  const blocos = fs.readdirSync(campaignDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const bloco of blocos) {
    const blocoPath = path.join(campaignDir, bloco.name);
    let tiles;
    try { tiles = fs.readdirSync(blocoPath, { withFileTypes: true }).filter((d) => d.isDirectory()); }
    catch { continue; }
    for (const tile of tiles) {
      const tileId = tile.name.trim().toUpperCase();
      if (!looksLikeTileId(tileId)) {
        skipped.push({ tile_id: tileId, reason: 'not_tile_id', path: path.join(blocoPath, tile.name) });
        continue;
      }
      const pasta = path.join(blocoPath, tile.name);
      if (requireInfo && !hasInfoMarker(pasta)) {
        skipped.push({ tile_id: tileId, reason: 'missing_info_marker', path: pasta, campaign, bloco: bloco.name });
        continue;
      }
      found.push({
        tile_id: tileId,
        status_code: 1,
        hostname: null, // filled later
        bloco: bloco.name,
        pasta_saida: pasta.replace(/\\/g, '/'),
        out_dir: campaignDir.replace(/\\/g, '/'),
        pipeline: 'adopt_disk',
        rodada_id: `sync-disk-${campaign}`,
      });
    }
  }
  return { found, skipped };
}

async function postJson(url, token, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-ALS-Token': token,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log(`Usage: node scripts/sync-als-done-from-disk.js [--dry-run] [--root O:/ALS_IGC]`);
    process.exit(0);
  }

  const token = process.env.ALS_MACHINE_TOKEN || '';
  if (!opts.dryRun && !token) {
    console.error('ALS_MACHINE_TOKEN is required (or pass --dry-run).');
    process.exit(1);
  }

  console.log(`Root: ${opts.root}`);
  console.log(`Campaigns: ${opts.campaigns.join(', ')}`);
  console.log(`Require INFO marker: ${opts.requireInfo}`);
  console.log(`API: ${opts.apiUrl}`);
  console.log(`Mode: ${opts.dryRun ? 'DRY-RUN' : 'LIVE'}`);

  const all = [];
  const allSkipped = [];
  for (const campaign of opts.campaigns) {
    console.log(`\nScanning ${campaign}...`);
    const { found, skipped } = scanCampaign(opts.root, campaign, opts.requireInfo);
    console.log(`  ready=${found.length} skipped=${skipped.length}`);
    for (const row of found) {
      row.hostname = opts.hostname;
      row.campaign = campaign;
    }
    all.push(...found);
    allSkipped.push(...skipped);
  }

  // de-dupe by tile_id (keep first)
  const seen = new Set();
  const unique = [];
  let dupes = 0;
  for (const row of all) {
    if (seen.has(row.tile_id)) { dupes += 1; continue; }
    seen.add(row.tile_id);
    unique.push(row);
  }

  console.log(`\nTotal ready (with INFO): ${all.length}`);
  console.log(`Unique tile_ids: ${unique.length} (dupes dropped: ${dupes})`);
  console.log(`Skipped: ${allSkipped.length}`);
  const byReason = {};
  for (const s of allSkipped) byReason[s.reason] = (byReason[s.reason] || 0) + 1;
  console.log('Skip reasons:', byReason);

  const outDir = path.join(__dirname, '..', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const manifestPath = path.join(outDir, 'als-sync-disk-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({
    scanned_at: new Date().toISOString(),
    root: opts.root,
    campaigns: opts.campaigns,
    unique_count: unique.length,
    skipped: allSkipped,
    tiles: unique.map((t) => t.tile_id),
  }, null, 2));
  console.log(`Manifest: ${manifestPath}`);

  if (opts.dryRun) {
    console.log('Dry-run complete — no API calls.');
    return;
  }

  let updated = 0;
  let noop = 0;
  let otherSkip = 0;
  const batches = chunk(unique, opts.batchSize);
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const results = batch.map((t) => ({
      tile_id: t.tile_id,
      status_code: 1,
      hostname: t.hostname,
      bloco: t.bloco,
      pasta_saida: t.pasta_saida,
      out_dir: t.out_dir,
      pipeline: t.pipeline,
      rodada_id: t.rodada_id,
    }));
    process.stdout.write(`  report batch ${i + 1}/${batches.length} (${results.length})... `);
    const res = await postJson(`${opts.apiUrl.replace(/\/$/, '')}/api/v1/als/tiles/report`, token, {
      track: 'lidar',
      results,
    });
    const u = (res.updated || []).length;
    const s = res.skipped || [];
    updated += u;
    for (const sk of s) {
      if (sk.reason === 'already_ok_noop' || sk.reason === 'already_ok') noop += 1;
      else otherSkip += 1;
    }
    console.log(`updated=${u} skipped=${s.length}`);
  }

  const summary = await fetch(`${opts.apiUrl.replace(/\/$/, '')}/api/v1/als/summary`, {
    headers: { 'X-ALS-Token': token },
  }).then((r) => r.json());

  console.log('\nDone.');
  console.log(`Reported OK updates: ${updated}`);
  console.log(`Already OK (noop): ${noop}`);
  console.log(`Other skipped: ${otherSkip}`);
  console.log('Online summary:', JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
