/**
 * Export Leucaena polygons from a platform SQLite backup to GeoJSON.
 *
 * Usage:
 *   node scripts/export-polygons-geojson.js <path-to.db> [output.geojson]
 *
 * If output is omitted, writes <basename>_polygons.geojson next to the .db file.
 */
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

function tableColumns(db, table) {
  const res = db.exec(`PRAGMA table_info(${table})`);
  if (!res.length) return [];
  const nameIdx = res[0].columns.indexOf('name');
  if (nameIdx === -1) return [];
  return res[0].values.map((row) => row[nameIdx]);
}

function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: node scripts/export-polygons-geojson.js <backup.db> [out.geojson]');
    process.exit(1);
  }
  const resolved = path.resolve(inputPath);
  if (!fs.existsSync(resolved)) {
    console.error('File not found:', resolved);
    process.exit(1);
  }

  const outArg = process.argv[3];
  const defaultOut = path.join(
    path.dirname(resolved),
    `${path.basename(resolved, path.extname(resolved))}_polygons.geojson`
  );
  const outPath = outArg ? path.resolve(outArg) : defaultOut;

  const buf = fs.readFileSync(resolved);

  return initSqlJs().then((SQL) => {
    const db = new SQL.Database(buf);
    const cols = tableColumns(db, 'polygons');
    if (!cols.length) {
      console.error('Table "polygons" not found or empty schema.');
      process.exit(1);
    }

    let sql = 'SELECT * FROM polygons';
    const conditions = [];
    if (cols.includes('deleted_at')) {
      conditions.push('deleted_at IS NULL');
    }
    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    const stmt = db.prepare(sql);
    const features = [];
    while (stmt.step()) {
      const row = stmt.getAsObject();
      let geometry;
      try {
        geometry = typeof row.geometry === 'string' ? JSON.parse(row.geometry) : row.geometry;
      } catch (e) {
        console.warn('Skip polygon', row.id, 'invalid geometry JSON');
        continue;
      }
      if (!geometry || !geometry.type || !geometry.coordinates) {
        console.warn('Skip polygon', row.id, 'missing geometry');
        continue;
      }

      const props = { ...row };
      delete props.geometry;
      features.push({
        type: 'Feature',
        id: row.id,
        properties: props,
        geometry,
      });
    }
    stmt.free();
    db.close();

    const fc = {
      type: 'FeatureCollection',
      name: 'leucaena_polygons',
      generated: new Date().toISOString(),
      source_db: path.basename(resolved),
      features,
    };

    fs.writeFileSync(outPath, JSON.stringify(fc), 'utf8');
    console.log(`Wrote ${features.length} features → ${outPath}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
