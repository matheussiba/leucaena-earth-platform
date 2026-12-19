const express = require('express');
const http    = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const compression = require('compression');
const crypto = require('crypto');

try {
  const envFile = require('fs').readFileSync(require('path').join(__dirname, '.env'), 'utf8');
  for (let line of envFile.split(/\r?\n/)) {
    line = line.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    let key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
} catch (e) { /* no .env file, use system env vars */ }
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { initDB, queryAll, queryOne, runSQL, persist, DB_PATH } = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const BUILD_ID = Date.now().toString();

const fs = require('fs');
const backupRemote = require('./backup-remote');
const { validatePolygonGeometry, polygonAreaHa: computePolygonAreaHa } = require('./geometry-validate');
const monitoring = require('./monitoring');

monitoring.init();
monitoring.installGlobalHandlers();

const { Resend } = require('resend');

const GMAPS_KEY = process.env.GOOGLE_MAPS_KEY || '';
const GA_ID = process.env.GOOGLE_ANALYTICS_ID || '';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const RESEND_FROM = process.env.RESEND_FROM || 'leucaena.earth <noreply@leucaena.earth>';
const IMMUTABLE_USER = process.env.IMMUTABLE_USER || '';
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

// Optional LLM proxy used by the internal /life scratch UI (DeepSeek-compatible).
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_BASE_URL = process.env.AI_BASE_URL || 'https://api.deepseek.com';
const AI_MODEL = process.env.AI_MODEL || 'deepseek-chat';

function getBaseUrl(req) {
  if (process.env.NODE_ENV === 'production') return 'https://map.leucaena.earth';
  return req.protocol + '://' + req.get('host');
}

function sendWelcomeInboxMessage(targetUsername) {
  const existing = queryOne("SELECT id FROM messages WHERE target = ? AND subject LIKE '%Bem-vindo%leucaena%'", [targetUsername]);
  if (existing) return;
  const admin = queryOne("SELECT username FROM users WHERE role = 'superadmin' AND is_active = 1 ORDER BY id ASC LIMIT 1");
  const sender = admin ? admin.username : 'leucaena.earth';
  const now = new Date().toISOString();
  const subject = 'Bem-vindo ao leucaena.earth! 🌱';
  const body =
    'Olá! Bem-vindo(a) ao leucaena.earth!\n\n' +
    'Fico feliz demais que você quer fazer parte desse projeto científico com a gente!\n\n' +
    'Antes de começar, dá uma olhada na seção "Como mapear" (ícone 📖 no menu), pois lá tem instruções e um vídeo tutorial bem importantes.\n\n' +
    'Uma coisa bacana: só de mapear 1 polígono de leucena (desenhar o contorno de um aglomerado), você já passa a aparecer na seção de colaboradores do site!\n\n' +
    'Qualquer dúvida, sugestão ou ideia, pode responder esta mensagem. Vou ficar muito feliz em ajudar!\n\n' +
    'Um forte abraço!';
  // is_system = 1 keeps these auto-messages from flooding the super admin's inbox.
  // Only the actual recipient (target) sees them; the visibility query treats
  // them as targeted-only regardless of the requester's role.
  runSQL('INSERT INTO messages (sender, subject, body, target, allow_reply, is_system, created_at) VALUES (?, ?, ?, ?, 1, 1, ?)',
    [sender, subject, body, targetUsername, now]);

  const nowPlus1 = new Date(Date.now() + 1000).toISOString();
  const newsSubject = 'Novidades: Vídeo tutorial de mapeamento 📺';
  const newsBody =
    'Foi adicionado um vídeo na seção "Como Mapear" explicando o procedimento de mapeamento.\n\n' +
    'O objetivo é que sejam desenhados polígonos ao redor dos aglomerados de leucena (áreas onde há duas ou mais leucenas juntas) sobre as imagens de satélite.\n\n' +
    'O vídeo explica como fazer isso passo a passo!\n\n' +
    '🎬 Assista ao vídeo: https://www.youtube.com/watch?v=S7NCnasL1oQ\n\n' +
    'Ou acesse a seção "Como Mapear" no menu superior (ícone 📖).';
  runSQL('INSERT INTO messages (sender, subject, body, target, allow_reply, is_system, created_at) VALUES (?, ?, ?, ?, 0, 1, ?)',
    [sender, newsSubject, newsBody, targetUsername, nowPlus1]);

  console.log(`[inbox] Welcome + news messages created for ${targetUsername} from ${sender}`);
}

async function sendWelcomeEmail(user) {
  if (!resend || !user.email) return;
  const firstName = (user.full_name || user.username || '').split(/\s+/)[0];
  const isGoogle = user.auth_provider === 'google';
  const credentialsBlock = isGoogle
    ? `<p>Você pode entrar usando sua conta <strong>Google</strong> a qualquer momento.</p>`
    : `<p>Para o seu primeiro acesso, seguem suas credenciais:</p>
       <p><strong>Usuário:</strong> ${escapeHtml(user.username)}<br><strong>E-mail:</strong> ${escapeHtml(user.email)}<br><strong>Senha:</strong> a senha que você definiu no cadastro<br>
       <em>(Você pode alterar a senha no menu da engrenagem depois que entrar.)</em></p>`;
  const html = `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.7">
  <p>Olá <strong>${escapeHtml(firstName)}</strong>!! Bem-vindo ao <a href="https://leucaena.earth/" style="color:#22c55e;font-weight:600">leucaena.earth</a>! 🌱</p>
  <p>Fico feliz demais que você entrou em contato e quer fazer parte desse projeto científico com a gente!</p>
  ${credentialsBlock}
  <p>Antes de começar, peço, por gentileza, que dê uma olhada na seção "<a href="https://map.leucaena.earth/#howto" style="color:#22c55e;font-weight:600">Como mapear</a>", pois lá tem instruções bem importantes.</p>
  <p>Ahh... e uma coisa bem bacana que é importante você saber é que só de mapear <strong>1 polígono de leucena</strong> (ou seja, desenhar o contorno de um aglomerado, uma área onde há duas ou mais leucenas juntas), você já passa a aparecer na <strong>seção de colaboradores do site</strong>!</p>
  <p>E esse trabalho vai além do mapeamento em si. A ideia é usar esses polígonos para gerar produtos como <strong>mapas da distribuição da leucena, estimativas de biomassa e estoque de carbono</strong>, e depois disponibilizar tudo isso de <strong>forma aberta no próprio site para apoiar pesquisa, gestão e tomada de decisão</strong>.</p>
  <p>E qualquer dúvida, sugestão de melhoria ou ideia de funcionalidade para o site, pode me mandar mensagem sem problema, vou ficar muito feliz em poder incorporar essas ideias na plataforma!</p>
  <p>Um forte abraço!</p>
</div>`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: user.email,
      subject: 'Bem-vindo ao leucaena.earth! 🌱',
      html
    });
    console.log(`Welcome email sent to ${user.email}`);
  } catch (e) {
    console.error('Welcome email error:', e.message, e);
  }
}
const GA_SCRIPT = GA_ID
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
  : '';

app.set('trust proxy', 1);

app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    const host = req.headers.host || '';
    if (host.endsWith('.onrender.com')) {
      return res.redirect(301, 'https://map.leucaena.earth' + req.url);
    }
    if (req.headers['x-forwarded-proto'] === 'http') {
      return res.redirect(301, 'https://' + host + req.url);
    }
  }
  next();
});

const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>leucaena.earth / Manutenção</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f172a 0%,#1a2e1a 50%,#0f172a 100%);color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;overflow:hidden}
.card{text-align:center;max-width:520px;padding:48px 40px;border:1px solid rgba(34,197,94,.2);border-radius:24px;background:rgba(30,41,59,.85);backdrop-filter:blur(12px);box-shadow:0 0 80px rgba(34,197,94,.08);animation:fadeUp .8s ease-out}
@keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
.logo{width:120px;height:120px;margin:0 auto 24px;border-radius:50%;border:3px solid rgba(34,197,94,.3);padding:8px;background:rgba(15,23,42,.6)}
.logo img{width:100%;height:100%;object-fit:contain;border-radius:50%}
h1{font-size:26px;margin-bottom:6px;color:#22c55e;letter-spacing:-.5px}
h2{font-size:16px;font-weight:400;color:#64748b;margin-bottom:28px}
.message{font-size:17px;line-height:1.7;color:#cbd5e1;margin-bottom:12px}
.message .accent{color:#22c55e;font-weight:600}
.gears{font-size:56px;margin-bottom:12px;display:flex;align-items:center;justify-content:center;gap:2px}
.gear{display:inline-block;animation:spin 3s linear infinite}
.gear:nth-child(2){animation-direction:reverse;animation-duration:2.4s;font-size:36px;margin-top:14px}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.sub{font-size:13px;color:#475569;margin-top:16px}
.dots{display:flex;gap:6px;justify-content:center;margin-top:24px}
.dots span{width:6px;height:6px;border-radius:50%;background:#22c55e;opacity:.4;animation:pulse 1.4s ease-in-out infinite}
.dots span:nth-child(2){animation-delay:.2s}
.dots span:nth-child(3){animation-delay:.4s}
@keyframes pulse{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}
</style>
</head>
<body>
<div class="card">
  <div class="logo"><img src="/img/leucaena-earth-logo.png" alt="leucaena.earth"></div>
  <h1>leucaena.earth</h1>
  <h2>Plataforma de Mapeamento</h2>
  <div class="gears"><span class="gear">⚙️</span><span class="gear">⚙️</span></div>
  <div class="message">
    Estamos fazendo alguns ajustes para<br>
    melhorar sua experiência.<br>
    <span class="accent">Já já estamos de volta!</span>
  </div>
  <div class="sub">Agradecemos a paciência</div>
  <div class="dots"><span></span><span></span><span></span></div>
</div>
</body>
</html>`;

function isMaintenanceModeEnabled() {
  const v = (process.env.MAINTENANCE_MODE || '').toString().trim().toLowerCase();
  return v === 'true' || v === '1' || v === 'yes';
}

const MAP_HOSTS = ['map.leucaena.earth', 'localhost', '127.0.0.1'];

function isMapHost(req) {
    const host = (req.hostname || req.headers.host || '').split(':')[0];
  return MAP_HOSTS.some(h => host === h) || host.endsWith('.onrender.com');
}

/** Maintenance splash on the map platform (map host + localhost for local testing). */
function isMaintenancePlatformHost(req) {
  const host = (req.hostname || req.headers.host || '').split(':')[0];
  return host === 'map.leucaena.earth' || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.onrender.com');
}

function parseCookies(req) {
  const str = req.headers.cookie || '';
  const map = {};
  str.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx < 1) return;
    map[pair.substring(0, idx).trim()] = pair.substring(idx + 1).trim();
  });
  return map;
}

function hasMaintenanceBypass(req, res) {
  const token = process.env.MAINTENANCE_BYPASS_TOKEN;
  if (!token) return false;
  if (req.query.bypass === token) {
    res.cookie('maint_bypass', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 4 * 60 * 60 * 1000
    });
    return true;
  }
  const cookies = parseCookies(req);
  return cookies.maint_bypass === token;
}

app.use((req, res, next) => {
  if (!isMaintenanceModeEnabled()) return next();
  if (!isMaintenancePlatformHost(req)) return next();
  if (hasMaintenanceBypass(req, res)) return next();
  const p = req.path || '';
  if (p === '/landing' || p === '/landing.html') return next();
  if (p === '/life' || p.startsWith('/life/')) return next();
  if (p === '/cmq' || p.startsWith('/cmq/')) return next();
  if (p === '/ws' || p.startsWith('/ws/')) return next();
  if (p === '/inventario' || p.startsWith('/inventario/')) return next();
  if (p === '/invest' || p.startsWith('/invest/')) return next();
  if (p === '/feira' || p.startsWith('/feira/')) return next();
  if (req.path.startsWith('/api/')) return next();
  if (p.startsWith('/img/') || p.startsWith('/css/') || p.startsWith('/js/') || p.startsWith('/fonts/')) {
    return next();
  }
  return res.status(200).type('html').set('X-Robots-Tag', 'noindex').send(MAINTENANCE_HTML);
});

const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['https://map.leucaena.earth', 'https://leucaena.earth'];

app.use(cors({
  origin: function (origin, cb) {
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGINS.includes(origin) || process.env.NODE_ENV !== 'production') return cb(null, true);
    cb(null, false);
  },
  credentials: true
}));
app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(monitoring.expressRequestHandler());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

/**
 * Append ?v=BUILD_ID to all locally-served <script src="/js/..."> and
 * <link href="/css/..."> tags so a deploy invalidates the browser cache
 * for the JS/CSS bundles (we already announce BUILD_ID over the socket,
 * but stale .js could still be served from the disk cache after the user
 * dismisses the update banner without doing a hard reload, which is what
 * happened when the hole-tool diagnostic logs failed to appear in
 * production after a fresh push).
 */
function _stampLocalAssets(html) {
  return html
    .replace(/(<script\s+src=")(\/js\/[^"?]+)(")/g, `$1$2?v=${BUILD_ID}$3`)
    .replace(/(<link\s+rel="stylesheet"\s+href=")(\/css\/[^"?]+)(")/g, `$1$2?v=${BUILD_ID}$3`);
}

app.get('/', (req, res) => {
  // index.html embeds ?v=BUILD_ID on /js/* and /css/* assets via _stampLocalAssets,
  // so any cached HTML would keep pointing to stale ?v= values and the user would
  // never load the new bundles after a deploy. Make the HTML uncacheable so every
  // navigation/reload re-fetches the fresh ?v= stamps.
  res.setHeader('Cache-Control', 'no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  if (isMapHost(req)) {
    const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    const mapsUrl = `https://maps.googleapis.com/maps/api/js?key=${GMAPS_KEY}&libraries=drawing,geometry,places&callback=initGoogleMapsCallback`;
    res.send(_stampLocalAssets(html).replace('__GOOGLE_MAPS_SCRIPT_URL__', mapsUrl).replace('__GA_SCRIPT__', GA_SCRIPT));
  } else {
    const mapUrl = `https://map.leucaena.earth`;
    const html = fs.readFileSync(path.join(__dirname, 'public', 'landing.html'), 'utf8');
    res.send(html.replace(/__MAP_URL__/g, mapUrl).replace('__GA_SCRIPT__', GA_SCRIPT));
  }
});

app.get('/landing', (req, res) => {
  const mapUrl = req.protocol + '://' + req.get('host');
  const html = fs.readFileSync(path.join(__dirname, 'public', 'landing.html'), 'utf8');
  res.send(html.replace(/__MAP_URL__/g, mapUrl).replace('__GA_SCRIPT__', GA_SCRIPT));
});

// Phase 4 (LGPD): Termos de Uso + Política de Privacidade. Both /termos and
// /privacidade serve the same combined document so the link from the auth modal
// works in PT/EN/ES without 404. Static file lives at public/termos.html.
app.get(['/termos', '/privacidade', '/terms', '/privacy'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'termos.html'));
});

// ---------------------------------------------------------------------------
// Internal scratch UI at /life (assets live in deleteme/life/, not linked
// from the public site). Optional Basic Auth via LIFE_PASSWORD. Writable CSVs
// go to {DATA_PATH}/life when DATA_PATH is set (same persistent disk as the DB).
// ---------------------------------------------------------------------------
const CP_DIR = path.join(__dirname, 'deleteme', 'life');
const CP_PASSWORD = process.env.LIFE_PASSWORD || process.env.CP_PASSWORD || '';
const CP_HOSTS = (process.env.LIFE_HOSTS || process.env.CP_HOSTS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const CP_DATA_DIR = (() => {
  const raw = process.env.LIFE_DATA_DIR || process.env.DATA_PATH || '';
  if (!raw) return CP_DIR;
  const base = path.resolve(raw);
  return path.basename(base).toLowerCase() === 'life' ? base : path.join(base, 'life');
})();

function cpGuard(req, res, next) {
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.set('Referrer-Policy', 'no-referrer');
  if (!CP_PASSWORD) return next();
  const hdr = req.headers.authorization || '';
  if (hdr.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(hdr.slice(6), 'base64').toString('utf8');
      const pass = decoded.slice(decoded.indexOf(':') + 1);
      if (pass === CP_PASSWORD) return next();
    } catch (_) { /* ignore */ }
  }
  res.set('WWW-Authenticate', 'Basic realm="Restricted", charset="UTF-8"');
  return res.status(401).send('Authentication required.');
}
function sendCpIndex(res) {
  res.set('Cache-Control', 'no-store');
  return res.sendFile(path.join(CP_DIR, 'index.html'));
}

app.use((req, res, next) => {
  const host = (req.hostname || '').toLowerCase();
  if (CP_HOSTS.includes(host) && req.method === 'GET' && req.path === '/') {
    return cpGuard(req, res, () => sendCpIndex(res));
  }
  next();
});

app.post('/life/api/mentor', cpGuard, async (req, res) => {
  if (!AI_API_KEY) return res.status(503).json({ error: 'IA nao configurada.' });
  const { logs: hist, totalHours, profile } = req.body || {};
  const th = Number(totalHours) || 0;
  const who = String(profile || '').toLowerCase() === 'gabi' ? 'gabi' : 'matheus';
  const recent = Array.isArray(hist)
    ? hist.slice(0, 8).map((l) => `${l.date}: ${l.subject} (${l.category}, ${l.minutes}m${l.topic ? ' - ' + l.topic : ''})`).join('\n')
    : '';
  const dayNames = ['Domingo', 'Segunda-feira', 'Terca-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sabado'];
  const currentDay = dayNames[new Date().getDay()];
  const prompt = who === 'gabi'
    ? (`Voce e um mentor academico sobrio para a reta final de doutorado e MBA.\n`
      + `A pesquisadora tem ${th.toFixed(1)} horas acumuladas de um plano de cerca de 1000 horas ate a defesa em abril de 2027.\n`
      + `Meta diaria: 5 horas. Atividades: Analise de dados, Leitura e Escrita. Frentes: Doutorado (capitulos 1, 2 e 3) e MBA.\n`
      + `Hoje e ${currentDay}.\nHistorico recente:\n${recent || 'Ainda sem registros recentes.'}\n\n`
      + `Gere JSON estrito com:\n`
      + `tacticalAdvice (o que fazer hoje: capitulo/atividade, tempo sugerido, foco pratico; conciso e profissional),\n`
      + `weekendAdvice (opcional: so se fizer sentido; senao string vazia).\n`
      + `Sem frases motivacionais nem citacoes. Apenas direcionamento.\n`
      + `Responda EXCLUSIVAMENTE o JSON valido.`)
    : (`Voce e um Mentor Senior de elite para concursos de alto nivel da Carreira de Controle e Regulacao (TCU, CGU, ANATEL, ANVISA, etc.).\n`
      + `O concurseiro possui atualmente ${th.toFixed(1)} horas estudadas de uma meta de 3.000 horas.\n`
      + `Hoje e ${currentDay}.\nHistorico recente de estudos:\n${recent || 'Ainda sem estudos recentes.'}\n\n`
      + `Rotina fixa do fim de semana dele:\n`
      + `- Sabado (3h a 4h): Simulados e Discursiva. Resolucao de provas antigas em tempo real e treino de redacao de notas tecnicas ou pareceres.\n`
      + `- Domingo: Recuperacao. Descanso absoluto do concurso. Nao sugira estudo aos domingos, apenas descanso e, no maximo, um planejamento leve da semana.\n\n`
      + `Gere uma resposta em JSON estrito com os campos:\n`
      + `tacticalAdvice (orientacao tatica direta e pratica sobre o que focar hoje; seja cirurgico, conciso e profissional),\n`
      + `weekendAdvice (se sexta/sabado/domingo, dica pratica para o simulado de domingo ou revisao; caso contrario, dica de ritmo continuo).\n`
      + `Nao inclua frases motivacionais nem citacoes: apenas direcionamento tatico.\n`
      + `Responda EXCLUSIVAMENTE o JSON valido, sem texto antes ou depois.`);
  const systemMsg = who === 'gabi'
    ? 'Voce e um mentor academico para doutorado e MBA. Seja preciso, sobrio e pratico.'
    : 'Voce e um orientador e mentor senior de concurseiros para concursos de Controle e Regulacao. Seja preciso, sobrio e estrategico.';
  try {
    const r = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_API_KEY}` },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: 'system', content: systemMsg },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
        response_format: { type: 'json_object' },
      }),
    });
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      return res.status(502).json({ error: 'Falha ao consultar a IA.', detail: t.slice(0, 200) });
    }
    const data = await r.json();
    const raw = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    let parsed = {};
    try { parsed = JSON.parse(raw); } catch (_) { /* fallback abaixo */ }
    res.json({
      tacticalAdvice: parsed.tacticalAdvice || (who === 'gabi'
        ? 'Priorize o capitulo aberto: leitura + escrita em blocos de 90 minutos.'
        : 'Mantenha o ciclo equilibrado entre questoes e teoria.'),
      weekendAdvice: parsed.weekendAdvice,
    });
  } catch (e) {
    res.status(502).json({ error: 'Erro ao consultar a IA.', detail: e.message });
  }
});

const CP_DATA_CSV = path.join(CP_DATA_DIR, 'data.csv');
const CP_DATA_CSV_SEED = path.join(CP_DIR, 'data.csv');
const CP_CSV_COLS = ['id', 'date', 'subject', 'category', 'minutes', 'topic', 'timestamp', 'owner', 'status'];
const cpLogStatus = (v) => {
  const s = String(v || '').trim().toLowerCase();
  return s === 'deleted' || s === 'subject_deleted' ? s : '';
};
const cpOwner = (v) => (String(v || '').trim().toLowerCase() === 'gabi' ? 'gabi' : 'matheus');
const CP_HORIZON = '2029-10-06';

function cpCsvEscape(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function cpLogsToCsv(logs) {
  const lines = [CP_CSV_COLS.join(',')];
  (logs || []).forEach((l) => {
    lines.push(CP_CSV_COLS.map((c) => cpCsvEscape(l[c])).join(','));
  });
  return lines.join('\n') + '\n';
}
function cpParseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const src = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; }
        else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.length && r.some((c) => c !== ''));
}
function cpCsvToLogs(text) {
  const rows = cpParseCsv(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => String(h).trim().toLowerCase());
  return rows.slice(1).map((r, i) => {
    const o = {};
    header.forEach((h, idx) => { o[h] = r[idx]; });
    return {
      id: o.id || `log_${Date.now()}_${i}`,
      date: String(o.date || '').slice(0, 10),
      subject: o.subject || '',
      category: o.category || '',
      minutes: Math.max(0, parseInt(o.minutes, 10) || 0),
      topic: (o.topic || '').trim() || undefined,
      timestamp: Number(o.timestamp) || Date.now() - i * 1000,
      owner: cpOwner(o.owner),
      status: cpLogStatus(o.status),
    };
  }).filter((l) => l.minutes > 0 && l.date);
}
function cpEnsureDataCsv() {
  try {
    if (!fs.existsSync(CP_DATA_DIR)) fs.mkdirSync(CP_DATA_DIR, { recursive: true });
    if (!fs.existsSync(CP_DATA_CSV)) {
      if (CP_DATA_DIR !== CP_DIR && fs.existsSync(CP_DATA_CSV_SEED)) {
        fs.copyFileSync(CP_DATA_CSV_SEED, CP_DATA_CSV);
      } else {
        fs.writeFileSync(CP_DATA_CSV, CP_CSV_COLS.join(',') + '\n', 'utf8');
      }
    }
  } catch (_) { /* ignore */ }
}
cpEnsureDataCsv();

app.get('/life/api/logs', cpGuard, (_req, res) => {
  try {
    cpEnsureDataCsv();
    const text = fs.readFileSync(CP_DATA_CSV, 'utf8');
    res.set('Cache-Control', 'no-store');
    res.json({ logs: cpCsvToLogs(text) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/life/api/logs', cpGuard, (req, res) => {
  try {
    const incoming = Array.isArray(req.body && req.body.logs) ? req.body.logs : [];
    const clean = incoming.map((o, i) => ({
      id: o.id || `log_${Date.now()}_${i}`,
      date: String(o.date || '').slice(0, 10),
      subject: o.subject || '',
      category: o.category || '',
      minutes: Math.max(0, parseInt(o.minutes, 10) || 0),
      topic: (o.topic || '').trim() || '',
      timestamp: Number(o.timestamp) || Date.now() - i * 1000,
      owner: cpOwner(o.owner),
      status: cpLogStatus(o.status),
    })).filter((l) => l.minutes > 0 && l.date);
    cpEnsureDataCsv();
    fs.writeFileSync(CP_DATA_CSV, cpLogsToCsv(clean), 'utf8');
    res.json({ ok: true, count: clean.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const CP_METAS_CSV = path.join(CP_DATA_DIR, 'metas.csv');
const CP_METAS_CSV_SEED = path.join(CP_DIR, 'metas.csv');
const CP_META_COLS = ['id', 'owner', 'who', 'title', 'category', 'status', 'target', 'steps', 'notes', 'updated'];
const cpWho = (v) => (['matheus', 'gabi'].includes(String(v || '').trim().toLowerCase()) ? String(v).trim().toLowerCase() : 'nos');

function cpMetasToCsv(metas) {
  const lines = [CP_META_COLS.join(',')];
  (metas || []).forEach((m) => {
    lines.push(CP_META_COLS.map((c) => cpCsvEscape(c === 'steps' ? JSON.stringify(m.steps || []) : m[c])).join(','));
  });
  return lines.join('\n') + '\n';
}
function cpCsvToMetas(text) {
  const rows = cpParseCsv(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => String(h).trim().toLowerCase());
  return rows.slice(1).map((r, i) => {
    const o = {};
    header.forEach((h, idx) => { o[h] = r[idx]; });
    let steps = [];
    try {
      const parsed = JSON.parse(o.steps || '[]');
      if (Array.isArray(parsed)) {
        steps = parsed
          .map((s) => (typeof s === 'string' ? { t: s, done: false } : { t: String((s && s.t) || ''), done: !!(s && s.done) }))
          .filter((s) => s.t.trim());
      }
    } catch (_) { /* ignore */ }
    return {
      id: o.id || `meta_${Date.now()}_${i}`,
      owner: o.owner === 'gabi' ? 'gabi' : 'casal',
      who: cpWho(o.who),
      title: String(o.title || '').trim(),
      category: String(o.category || '').trim() || 'Vida',
      status: ['planejado', 'andamento', 'concluido'].includes(o.status) ? o.status : 'planejado',
      target: /^\d{4}-\d{2}-\d{2}$/.test(String(o.target || '')) ? o.target : CP_HORIZON,
      steps,
      notes: String(o.notes || '').trim(),
      updated: Number(o.updated) || Date.now() - i * 1000,
    };
  }).filter((m) => m.title);
}
function cpEnsureMetasCsv() {
  try {
    if (!fs.existsSync(CP_DATA_DIR)) fs.mkdirSync(CP_DATA_DIR, { recursive: true });
    if (!fs.existsSync(CP_METAS_CSV)) {
      if (CP_DATA_DIR !== CP_DIR && fs.existsSync(CP_METAS_CSV_SEED)) {
        fs.copyFileSync(CP_METAS_CSV_SEED, CP_METAS_CSV);
      } else {
        fs.writeFileSync(CP_METAS_CSV, CP_META_COLS.join(',') + '\n', 'utf8');
      }
    }
  } catch (_) { /* ignore */ }
}
cpEnsureMetasCsv();

app.get('/life/api/metas', cpGuard, (_req, res) => {
  try {
    cpEnsureMetasCsv();
    const text = fs.readFileSync(CP_METAS_CSV, 'utf8');
    res.set('Cache-Control', 'no-store');
    res.json({ metas: cpCsvToMetas(text) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/life/api/metas', cpGuard, (req, res) => {
  try {
    const incoming = Array.isArray(req.body && req.body.metas) ? req.body.metas : [];
    const clean = incoming.map((o, i) => ({
      id: o.id || `meta_${Date.now()}_${i}`,
      owner: o.owner === 'gabi' ? 'gabi' : 'casal',
      who: cpWho(o.who),
      title: String(o.title || '').trim(),
      category: String(o.category || '').trim() || 'Vida',
      status: ['planejado', 'andamento', 'concluido'].includes(o.status) ? o.status : 'planejado',
      target: /^\d{4}-\d{2}-\d{2}$/.test(String(o.target || '')) ? o.target : CP_HORIZON,
      steps: (Array.isArray(o.steps) ? o.steps : [])
        .map((s) => ({ t: String((s && s.t) || '').trim(), done: !!(s && s.done) }))
        .filter((s) => s.t),
      notes: String(o.notes || '').trim(),
      updated: Number(o.updated) || Date.now(),
    })).filter((m) => m.title);
    cpEnsureMetasCsv();
    fs.writeFileSync(CP_METAS_CSV, cpMetasToCsv(clean), 'utf8');
    res.json({ ok: true, count: clean.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get(['/life', '/life/'], cpGuard, (_req, res) => sendCpIndex(res));
app.use('/life', cpGuard, (req, res, next) => {
  // Avoid stale app.js/app.css after deploys (badge/milagre UI).
  res.set('Cache-Control', 'no-store');
  next();
}, express.static(CP_DIR));

// ---------------------------------------------------------------------------
// Lab workstations scheduler: /ws (canonical) + /cmq (legacy mirror).
// Same built assets (deleteme/ws/) and same cmq_store SQLite state.
// Optional Basic Auth via CMQ_PASSWORD (alias WS_PASSWORD).
// ---------------------------------------------------------------------------
const CMQ_DIR = path.join(__dirname, 'deleteme', 'ws');
const CMQ_PASSWORD = process.env.WS_PASSWORD || process.env.CMQ_PASSWORD || '';
/** Shared secret for machine agents (LAB_STORAGE_TOKEN preferred; CMQ_STORAGE_TOKEN still accepted). */
const LAB_STORAGE_TOKEN =
  process.env.LAB_STORAGE_TOKEN || process.env.CMQ_STORAGE_TOKEN || '';
const CMQ_HOSTS = (process.env.CMQ_HOSTS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const WS_HOSTS = (process.env.WS_HOSTS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const LAB_STORAGE_HISTORY_DAYS = 90;

function cmqGuard(req, res, next) {
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.set('Referrer-Policy', 'no-referrer');
  if (!CMQ_PASSWORD) return next();
  const hdr = req.headers.authorization || '';
  if (hdr.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(hdr.slice(6), 'base64').toString('utf8');
      const pass = decoded.slice(decoded.indexOf(':') + 1);
      if (pass === CMQ_PASSWORD) return next();
    } catch (_) { /* ignore */ }
  }
  const realm = (req.path || '').startsWith('/ws') ? 'WS' : 'CMQ';
  res.set('WWW-Authenticate', `Basic realm="${realm}", charset="UTF-8"`);
  return res.status(401).send('Authentication required.');
}
/** Canonical SPA under /ws (built with base /ws/). */
function sendWsIndex(res) {
  res.set('Cache-Control', 'no-store');
  return res.sendFile(path.join(CMQ_DIR, 'index.html'));
}
/** Legacy /cmq mirror — rewrite asset URLs from /ws/ → /cmq/. */
function sendCmqIndex(res) {
  try {
    const html = fs
      .readFileSync(path.join(CMQ_DIR, 'index.html'), 'utf8')
      .split('/ws/')
      .join('/cmq/');
    res.set('Cache-Control', 'no-store');
    return res.type('html').send(html);
  } catch (e) {
    return res.status(500).send('CMQ index unavailable');
  }
}
function cmqReadKey(key, fallback) {
  try {
    const row = queryOne('SELECT value FROM cmq_store WHERE key = ?', [key]);
    if (!row || row.value == null) return fallback;
    return JSON.parse(row.value);
  } catch (_) {
    return fallback;
  }
}
function cmqWriteKey(key, value) {
  runSQL(
    'INSERT OR REPLACE INTO cmq_store (key, value, updated_at) VALUES (?, ?, ?)',
    [key, JSON.stringify(value), new Date().toISOString()]
  );
}

app.use((req, res, next) => {
  const host = (req.hostname || '').toLowerCase();
  if (req.method === 'GET' && req.path === '/') {
    if (WS_HOSTS.includes(host)) return cmqGuard(req, res, () => sendWsIndex(res));
    if (CMQ_HOSTS.includes(host)) return cmqGuard(req, res, () => sendCmqIndex(res));
  }
  next();
});

function handleCmqStateGet(_req, res) {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({
      workstations: cmqReadKey('workstations', []),
      members: cmqReadKey('members', []),
      reservations: cmqReadKey('reservations', []),
      deletionLog: cmqReadKey('deletionLog', []),
      activityLog: cmqReadKey('activityLog', []),
      labs: cmqReadKey('labs', ['CMQ']),
      disabledLabs: cmqReadKey('disabledLabs', []),
      rules: cmqReadKey('rules', null),
      storageLatest: cmqReadKey('storageLatest', {}),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function handleCmqStatePut(req, res) {
  try {
    const body = req.body || {};
    if (Array.isArray(body.workstations)) cmqWriteKey('workstations', body.workstations);
    if (Array.isArray(body.members)) cmqWriteKey('members', body.members);
    if (Array.isArray(body.reservations)) cmqWriteKey('reservations', body.reservations);
    if (Array.isArray(body.deletionLog)) cmqWriteKey('deletionLog', body.deletionLog);
    if (Array.isArray(body.activityLog)) cmqWriteKey('activityLog', body.activityLog);
    if (Array.isArray(body.labs)) cmqWriteKey('labs', body.labs);
    if (Array.isArray(body.disabledLabs)) cmqWriteKey('disabledLabs', body.disabledLabs);
    if (body.rules && typeof body.rules === 'object') cmqWriteKey('rules', body.rules);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

/**
 * Disk monitoring from lab PCs (C:/D:).
 * Auth: X-Lab-Storage-Token (or legacy X-CMQ-Storage-Token) / Bearer LAB_STORAGE_TOKEN
 */
function labStorageAuth(req, res, next) {
  if (!LAB_STORAGE_TOKEN) {
    return res.status(503).json({ error: 'LAB_STORAGE_TOKEN not configured on server' });
  }
  const headerToken = String(
    req.headers['x-lab-storage-token'] || req.headers['x-cmq-storage-token'] || ''
  ).trim();
  const auth = String(req.headers.authorization || '');
  const bearer = auth.toLowerCase().startsWith('bearer ')
    ? auth.slice(7).trim()
    : '';
  if (headerToken === LAB_STORAGE_TOKEN || bearer === LAB_STORAGE_TOKEN) return next();
  return res.status(401).json({ error: 'invalid storage token' });
}

function normalizeStorageReport(body) {
  const disksIn = Array.isArray(body.disks) ? body.disks : [];
  const disks = disksIn
    .map((d) => {
      const mount = String(d.mount || d.letter || d.drive || '').trim().toUpperCase();
      const totalBytes = Number(d.totalBytes ?? d.total);
      const freeBytes = Number(d.freeBytes ?? d.free);
      if (!mount || !Number.isFinite(totalBytes) || !Number.isFinite(freeBytes)) return null;
      return {
        mount: mount.endsWith(':') ? mount : `${mount}:`,
        totalBytes: Math.max(0, Math.round(totalBytes)),
        freeBytes: Math.max(0, Math.round(freeBytes)),
      };
    })
    .filter(Boolean);
  if (!disks.length) return null;
  const collectedAt =
    typeof body.collectedAt === 'string' && !Number.isNaN(Date.parse(body.collectedAt))
      ? body.collectedAt
      : new Date().toISOString();
  return {
    workstationId: body.workstationId ? String(body.workstationId).trim() : '',
    bay: body.bay != null ? String(body.bay).trim() : '',
    hostname: body.hostname ? String(body.hostname).trim() : '',
    ip: body.ip ? String(body.ip).trim() : '',
    disks,
    collectedAt,
  };
}

function resolveStorageKey(report, workstations) {
  if (report.workstationId) {
    const byId = workstations.find((w) => w && w.id === report.workstationId);
    if (byId) return byId.id;
    // Accept exact id even if not yet in catalog (first report before UI edit)
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*-baia-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(report.workstationId)) {
      return report.workstationId;
    }
  }
  if (report.ip) {
    const byIp = workstations.find(
      (w) => w && String(w.ip || '').trim() === report.ip
    );
    if (byIp) return byIp.id;
  }
  if (report.bay) {
    const bayNorm = String(report.bay).trim().replace(/^0+/, '') || '0';
    const byBay = workstations.find((w) => {
      const b = String(w.bayNumber ?? '').trim();
      return b === report.bay || b.replace(/^0+/, '') === bayNorm;
    });
    if (byBay) return byBay.id;
  }
  return report.workstationId || report.hostname || report.ip || report.bay || null;
}

function handleLabStoragePost(req, res) {
  try {
    const report = normalizeStorageReport(req.body || {});
    if (!report) return res.status(400).json({ error: 'invalid payload: disks required' });
    const workstations = cmqReadKey('workstations', []);
    const key = resolveStorageKey(report, Array.isArray(workstations) ? workstations : []);
    if (!key) return res.status(400).json({ error: 'could not resolve workstation (send workstationId, ip or bay)' });

    const latest = cmqReadKey('storageLatest', {}) || {};
    latest[key] = { ...report, workstationId: key };
    cmqWriteKey('storageLatest', latest);

    const prevHistory = cmqReadKey('storageHistory', []);
    const history = Array.isArray(prevHistory) ? prevHistory.slice() : [];
    history.push({ ...report, workstationId: key });
    const cutoff = Date.now() - LAB_STORAGE_HISTORY_DAYS * 24 * 60 * 60 * 1000;
    const trimmed = history.filter((h) => {
      const t = Date.parse(h.collectedAt || '');
      return Number.isFinite(t) && t >= cutoff;
    });
    cmqWriteKey('storageHistory', trimmed);

    res.json({ ok: true, workstationId: key, disks: report.disks.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function handleLabStorageGet(_req, res) {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({
      latest: cmqReadKey('storageLatest', {}),
      history: cmqReadKey('storageHistory', []),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function mountLabApp(prefix, sendIndex) {
  app.get(`${prefix}/api/state`, cmqGuard, handleCmqStateGet);
  app.put(`${prefix}/api/state`, cmqGuard, handleCmqStatePut);
  app.post(`${prefix}/api/storage`, labStorageAuth, handleLabStoragePost);
  app.get(`${prefix}/api/storage`, cmqGuard, handleLabStorageGet);
  app.get([prefix, `${prefix}/`], cmqGuard, (_req, res) => sendIndex(res));
  app.use(prefix, cmqGuard, (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, express.static(CMQ_DIR), (req, res) => {
    if (req.method === 'GET') return sendIndex(res);
    return res.status(404).end();
  });
}

mountLabApp('/cmq', sendCmqIndex);
mountLabApp('/ws', sendWsIndex);

// Internal Inventário Florestal at /inventario (built assets in deleteme/inventario/).
// Optional Basic Auth via INVENTARIO_PASSWORD. State lives in inventario_store
// inside the same SQLite DB on DATA_PATH.
// ---------------------------------------------------------------------------
const INVENTARIO_DIR = path.join(__dirname, 'deleteme', 'inventario');
const INVENTARIO_PASSWORD = process.env.INVENTARIO_PASSWORD || '';
const INVENTARIO_HOSTS = (process.env.INVENTARIO_HOSTS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

function inventarioGuard(req, res, next) {
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.set('Referrer-Policy', 'no-referrer');
  if (!INVENTARIO_PASSWORD) return next();
  const hdr = req.headers.authorization || '';
  if (hdr.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(hdr.slice(6), 'base64').toString('utf8');
      const pass = decoded.slice(decoded.indexOf(':') + 1);
      if (pass === INVENTARIO_PASSWORD) return next();
    } catch (_) { /* ignore */ }
  }
  res.set('WWW-Authenticate', 'Basic realm="Inventario", charset="UTF-8"');
  return res.status(401).send('Authentication required.');
}
function sendInventarioIndex(res) {
  res.set('Cache-Control', 'no-store');
  return res.sendFile(path.join(INVENTARIO_DIR, 'index.html'));
}
function inventarioReadKey(key, fallback) {
  try {
    const row = queryOne('SELECT value FROM inventario_store WHERE key = ?', [key]);
    if (!row || row.value == null) return fallback;
    return JSON.parse(row.value);
  } catch (_) {
    return fallback;
  }
}
function inventarioWriteKey(key, value) {
  runSQL(
    'INSERT OR REPLACE INTO inventario_store (key, value, updated_at) VALUES (?, ?, ?)',
    [key, JSON.stringify(value), new Date().toISOString()]
  );
}

app.use((req, res, next) => {
  const host = (req.hostname || '').toLowerCase();
  if (INVENTARIO_HOSTS.includes(host) && req.method === 'GET' && req.path === '/') {
    return inventarioGuard(req, res, () => sendInventarioIndex(res));
  }
  next();
});

app.get('/inventario/api/state', inventarioGuard, (_req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({
      inventarios: inventarioReadKey('inventarios', []),
      grupos: inventarioReadKey('grupos', []),
      parcelas: inventarioReadKey('parcelas', []),
      arvores: inventarioReadKey('arvores', []),
      activityLog: inventarioReadKey('activityLog', []),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/inventario/api/state', inventarioGuard, (req, res) => {
  try {
    const body = req.body || {};
    if (Array.isArray(body.inventarios)) inventarioWriteKey('inventarios', body.inventarios);
    if (Array.isArray(body.grupos)) inventarioWriteKey('grupos', body.grupos);
    if (Array.isArray(body.parcelas)) inventarioWriteKey('parcelas', body.parcelas);
    if (Array.isArray(body.arvores)) inventarioWriteKey('arvores', body.arvores);
    if (Array.isArray(body.activityLog)) inventarioWriteKey('activityLog', body.activityLog);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get(['/inventario', '/inventario/'], inventarioGuard, (_req, res) => sendInventarioIndex(res));
app.use('/inventario', inventarioGuard, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
}, express.static(INVENTARIO_DIR), (req, res) => {
  if (req.method === 'GET') return sendInventarioIndex(res);
  return res.status(404).end();
});

// Internal SibaInvest at /invest (assets in deleteme/invest/). Not linked from
// the public site. Optional Basic Auth via INVEST_PASSWORD. See invest-app.js.
require('./invest-app').registerInvest(app);

// ---------------------------------------------------------------------------
// Feira — organic marketplace at /feira (static assets in deleteme/feira/).
// Not linked from the public site. Optional Basic Auth via FEIRA_PASSWORD.
// Optional host pin: FEIRA_HOSTS=feira.example.com serves this UI at /.
// ---------------------------------------------------------------------------
const FEIRA_DIR = path.join(__dirname, 'deleteme', 'feira');
const FEIRA_PASSWORD = process.env.FEIRA_PASSWORD || '';
const FEIRA_HOSTS = (process.env.FEIRA_HOSTS || '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

function feiraGuard(req, res, next) {
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.set('Referrer-Policy', 'no-referrer');
  if (!FEIRA_PASSWORD) return next();
  const hdr = req.headers.authorization || '';
  if (hdr.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(hdr.slice(6), 'base64').toString('utf8');
      const pass = decoded.slice(decoded.indexOf(':') + 1);
      if (pass === FEIRA_PASSWORD) return next();
    } catch (_) { /* ignore */ }
  }
  res.set('WWW-Authenticate', 'Basic realm="Feira", charset="UTF-8"');
  return res.status(401).send('Authentication required.');
}
function sendFeiraIndex(res) {
  res.set('Cache-Control', 'no-store');
  return res.sendFile(path.join(FEIRA_DIR, 'index.html'));
}

app.use((req, res, next) => {
  const host = (req.hostname || '').toLowerCase();
  if (FEIRA_HOSTS.includes(host) && req.method === 'GET' && req.path === '/') {
    return feiraGuard(req, res, () => sendFeiraIndex(res));
  }
  next();
});

const FEIRA_SECTIONS = new Set(['organicos', 'hortalicas', 'agro', 'chas', 'polpas', 'bio']);
const FEIRA_SEALS = new Set(['ORG', 'AE', 'ART', 'PANC', 'VV']);

function feiraReadKey(key, fallback) {
  try {
    const row = queryOne('SELECT value FROM feira_store WHERE key = ?', [key]);
    if (!row || row.value == null) return fallback;
    return JSON.parse(row.value);
  } catch (_) {
    return fallback;
  }
}
function feiraWriteKey(key, value) {
  runSQL(
    'INSERT OR REPLACE INTO feira_store (key, value, updated_at) VALUES (?, ?, ?)',
    [key, JSON.stringify(value), new Date().toISOString()]
  );
}
function sanitizeFeiraProducts(list) {
  if (!Array.isArray(list) || list.length > 300) return null;
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const id = String(raw.id || '').trim().slice(0, 80);
    const name = String(raw.name || '').trim().slice(0, 120);
    if (!id || !name || seen.has(id) || !FEIRA_SECTIONS.has(raw.section)) continue;
    const price = Number(raw.price);
    if (!Number.isFinite(price) || price < 0 || price > 100000) continue;
    seen.add(id);
    let compareAt = raw.compareAt == null || raw.compareAt === '' ? null : Number(raw.compareAt);
    if (compareAt != null && (!Number.isFinite(compareAt) || compareAt <= price)) compareAt = null;
    const dual = raw.dualWhere === raw.section || raw.dualWhere === 'ofertas' ? raw.dualWhere : null;
    const hex = (v) => (/^#[0-9A-Fa-f]{6}$/.test(v || '') ? v : null);
    const sale = ['unidade', 'peso', 'maco', 'duzia', 'caixa', 'litro'].includes(raw.sale) ? raw.sale : undefined;
    const netUnit = ['g', 'kg', 'ml', 'L'].includes(raw.netUnit) ? raw.netUnit : '';
    const netQty = netUnit && Number.isFinite(Number(raw.netQty)) && Number(raw.netQty) > 0
      ? Math.round(Number(raw.netQty) * 1000) / 1000
      : undefined;
    const offer = raw.offer === true || (compareAt != null && compareAt > price);
    const editorialWords = String(raw.editorial || raw.blurb || '').trim().split(/\s+/).filter(Boolean).slice(0, 35).join(' ');
    const seals = Array.isArray(raw.seals)
      ? [...new Set(raw.seals.map((s) => String(s || '').replace(/[<>]/g, '').trim().slice(0, 40)).filter(Boolean))].slice(0, 8)
      : [];
    out.push({
      id,
      name,
      section: raw.section,
      seals,
      unit: String(raw.unit || 'unidade').slice(0, 40),
      sale,
      netQty,
      netUnit: netUnit || undefined,
      price,
      compareAt,
      stock: Math.max(0, Math.min(9999, Math.round(Number(raw.stock) || 0))),
      art: String(raw.art || 'greens').slice(0, 24),
      variant: Number(raw.variant) || 0,
      wash: hex(raw.wash) || '#E7F0E4',
      accent: hex(raw.accent) || undefined,
      blurb: String(raw.blurb || '').slice(0, 400),
      editorial: dual ? editorialWords.slice(0, 800) : undefined,
      offer: offer || undefined,
      dualWhere: dual || undefined,
      tag: dual ? String(raw.tag || name).toUpperCase().slice(0, 48) : undefined,
      dot: hex(raw.dot) || (dual ? '#B8522E' : undefined),
      offerRank: Number.isFinite(Number(raw.offerRank)) ? Number(raw.offerRank) : (compareAt ? 50 : undefined),
      active: raw.active !== false,
      thumb: /^\/feira\/thumbs\/[a-z0-9-]+\/[a-z0-9-]+\.jpg(\?v=\d+)?$/.test(String(raw.thumb || '')) ? String(raw.thumb).slice(0, 180) : undefined,
    });
  }
  return out;
}

app.get('/feira/api/catalog', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const store = feiraStoreRecord(feiraClip(req.query.store, 40) || 'raiz');
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
  const products = feiraCatalogOf(store.id);
  const list = Array.isArray(products) && products.length ? products : (store.id === 'raiz' ? null : []);
  const pub = feiraStorePublic(store);
  delete pub.producer;
  res.json({ products: list, store: pub });
});

app.put('/feira/api/catalog', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  const storeId = feiraClip(req.body && req.body.storeId, 40) || 'raiz';
  if (!feiraCanEditStore(buyer, storeId) || !feiraStoreRecord(storeId)) {
    return res.status(403).json({ error: 'Só quem cuida desta loja altera os produtos.' });
  }
  const products = sanitizeFeiraProducts(req.body && req.body.products);
  if (!products) return res.status(400).json({ error: 'Catálogo inválido.' });
  feiraSaveCatalog(storeId, products);
  persist();
  res.json({ ok: true, count: products.length, products });
});

const feiraBuyerTokens = new Map();
const FEIRA_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const FEIRA_ROUTE_DEFAULTS = [
  { id: '3407', open: true, min: 100, fee: 6, freeFrom: 160, title: 'Entrega em até 1 dia corrido', day: 'Segunda a sexta', place: 'Porto Seguro - BA', note: 'Delivery de segunda a sexta.' },
  { id: '2458', open: false, min: 50, fee: 6, freeFrom: 0, title: 'Entrega qui 24', day: 'Quinta-feira', place: 'Porto Seguro - BA', note: 'Orla Norte, Mundaí, Paraíso dos Pataxós, Centro e Outeiros.' },
  { id: '3546', open: false, min: 70, fee: 10, freeFrom: 0, title: 'Entrega qui 24', day: 'Quinta-feira', place: 'Porto Seguro - BA', note: 'Bairros de Porto Seguro.' },
];

function feiraClip(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}
function feiraSaveSessions() {
  const now = Date.now();
  const out = {};
  for (const [token, buyer] of feiraBuyerTokens) {
    if (!buyer || (buyer.expiresAt && buyer.expiresAt < now)) continue;
    out[token] = buyer;
  }
  feiraWriteKey('buyer-sessions', out);
}
function feiraRestoreSessions() {
  const raw = feiraReadKey('buyer-sessions', {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const now = Date.now();
  for (const [token, buyer] of Object.entries(raw)) {
    if (!token || !buyer || !buyer.buyerId) continue;
    if (buyer.expiresAt && buyer.expiresAt < now) continue;
    feiraBuyerTokens.set(token, buyer);
  }
}
function feiraIssueBuyer(buyer) {
  const token = uuidv4();
  feiraBuyerTokens.set(token, {
    buyerId: feiraClip(buyer.buyerId, 120),
    name: feiraClip(buyer.name || 'Cliente', 80),
    email: feiraClip(buyer.email, 120),
    admin: false,
    role: buyer.role === 'producer' ? 'producer' : 'buyer',
    storeId: feiraClip(buyer.storeId || '', 40),
    expiresAt: Date.now() + FEIRA_SESSION_MS,
  });
  feiraSaveSessions();
  persist();
  return token;
}
function feiraBuyerFromReq(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token && feiraBuyerTokens.has(token)) {
    const buyer = feiraBuyerTokens.get(token);
    if (buyer && buyer.expiresAt && buyer.expiresAt < Date.now()) {
      feiraBuyerTokens.delete(token);
      feiraSaveSessions();
      persist();
    } else return buyer;
  }
  if (getUsernameFromToken(req) === 'msb') return { buyerId: 'msb', name: 'msb', email: '', admin: true, role: 'admin', storeId: '' };
  return null;
}
function feiraSlug(value) {
  return feiraClip(value, 80)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}
function feiraRaizDefaults() {
  return {
    id: 'raiz',
    slug: 'raiz',
    name: 'Raiz da Mantiqueira',
    city: 'Aiuruoca, MG',
    phone: '(73) 99827-3001',
    email: 'feira@leucaena.earth',
    whatsapp: '5573998273001',
    template: true,
  };
}
function feiraStores() {
  const raw = feiraReadKey('stores', []);
  return Array.isArray(raw) ? raw : [];
}
function feiraSaveStores(list) {
  feiraWriteKey('stores', list);
}
function feiraStoreRecord(idOrSlug) {
  const key = feiraClip(idOrSlug, 40);
  if (!key || key === 'raiz') {
    const saved = feiraReadKey('store-raiz', null);
    const extra = saved && typeof saved === 'object' ? saved : {};
    return { ...feiraRaizDefaults(), name: extra.name || feiraRaizDefaults().name, city: extra.city || feiraRaizDefaults().city, phone: extra.phone || feiraRaizDefaults().phone, email: extra.email || feiraRaizDefaults().email, whatsapp: extra.whatsapp || feiraRaizDefaults().whatsapp };
  }
  return feiraStores().find((store) => store && (store.id === key || store.slug === key)) || null;
}
function feiraStorePublic(store) {
  if (!store) return null;
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    city: store.city,
    phone: store.phone,
    email: store.email || '',
    whatsapp: store.whatsapp || '',
    template: Boolean(store.template),
    producer: store.producer ? { username: store.producer.username, name: store.producer.name || '' } : null,
  };
}
function feiraCatalogOf(storeId) {
  if (!storeId || storeId === 'raiz') {
    const products = feiraReadKey('catalog', null);
    return Array.isArray(products) ? products : null;
  }
  const all = feiraReadKey('catalogs', {});
  const list = all && typeof all === 'object' ? all[storeId] : null;
  return Array.isArray(list) ? list : [];
}
function feiraSaveCatalog(storeId, products) {
  if (!storeId || storeId === 'raiz') {
    feiraWriteKey('catalog', products);
    return;
  }
  const all = feiraReadKey('catalogs', {});
  const next = all && typeof all === 'object' && !Array.isArray(all) ? { ...all } : {};
  next[storeId] = products;
  feiraWriteKey('catalogs', next);
}
function feiraCanEditStore(buyer, storeId) {
  if (!buyer) return false;
  if (buyer.admin) return true;
  return buyer.role === 'producer' && buyer.storeId === storeId;
}
function feiraOrderStore(order) {
  return order && order.storeId ? order.storeId : 'raiz';
}
function feiraMoney(n) {
  return Math.round(Number(n) * 100) / 100;
}
function feiraAddress(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};
  const address = {
    name: feiraClip(a.name, 80),
    email: feiraClip(a.email, 120),
    phone: feiraClip(a.phone, 30),
    cep: feiraClip(a.cep, 12),
    street: feiraClip(a.street, 120),
    number: feiraClip(a.number, 20),
    complement: feiraClip(a.complement, 80),
    district: feiraClip(a.district, 80),
    city: feiraClip(a.city, 80),
    state: feiraClip(a.state, 40),
    recipient: feiraClip(a.recipient, 80),
    deliveryType: a.deliveryType === 'concierge' ? 'concierge' : 'residence',
  };
  if (!address.name || !address.phone || !address.street || !address.number || !address.district || !address.city) return null;
  return address;
}
function feiraOrderItems(raw, storeId) {
  if (!Array.isArray(raw) || !raw.length || raw.length > 80) return null;
  const catalog = feiraCatalogOf(storeId || 'raiz');
  const known = new Map(Array.isArray(catalog) ? catalog.map((p) => [p.id, p]) : []);
  const items = [];
  for (const line of raw) {
    if (!line || typeof line !== 'object') continue;
    const id = feiraClip(line.id, 80);
    const qty = Math.round(Number(line.qty));
    if (!id || !Number.isFinite(qty) || qty < 1 || qty > 99) continue;
    const product = known.get(id);
    const price = product ? Number(product.price) : Number(line.price);
    const name = product ? feiraClip(product.name, 120) : feiraClip(line.name, 120);
    const unit = product ? feiraClip(product.unit, 40) : feiraClip(line.unit || 'unidade', 40);
    if (!name || !Number.isFinite(price) || price < 0 || price > 100000) continue;
    items.push({ id, name, unit, qty, price: feiraMoney(price), line: feiraMoney(price * qty) });
  }
  return items.length ? items : null;
}
function feiraOrderNumber(orders) {
  const d = new Date();
  const prefix = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-`;
  const n = orders.filter((o) => String(o.number || '').startsWith(prefix)).length + 1;
  return prefix + String(n).padStart(3, '0');
}
function feiraOrderSummary(order) {
  const copy = { ...order };
  copy.hasReceipt = Boolean(order.receipt);
  delete copy.receipt;
  return copy;
}
function feiraOrders() {
  const orders = feiraReadKey('orders', []);
  return Array.isArray(orders) ? orders : [];
}
function feiraHistory() {
  const orders = feiraReadKey('orders-history', []);
  return Array.isArray(orders) ? orders : [];
}
function feiraAllOrders() {
  return feiraOrders().concat(feiraHistory());
}
function feiraSaveOrders(orders) {
  const live = Array.isArray(orders) ? orders.slice() : [];
  const history = feiraHistory();
  const seen = new Set(history.map((order) => order && order.id).filter(Boolean));
  const move = (order) => {
    if (!order || !order.id || seen.has(order.id)) return;
    history.push(order);
    seen.add(order.id);
  };
  while (live.length > 400) {
    const idx = live.findIndex((order) => order && (order.archived || feiraStageOf(order) === 'entregue'));
    if (idx >= 0) move(live.splice(idx, 1)[0]);
    else move(live.pop());
  }
  feiraWriteKey('orders', live);
  feiraWriteKey('orders-history', history);
}
function feiraPayStatus(value) {
  if (value === 'paid' || value === 'pago') return 'paid';
  if (value === 'refused' || value === 'recusado') return 'refused';
  return 'pending';
}
function feiraStamp(order, key) {
  if (!order.timeline || typeof order.timeline !== 'object' || Array.isArray(order.timeline)) order.timeline = {};
  if (!order.timeline[key]) order.timeline[key] = new Date().toISOString();
}
function feiraSanitizeDeliveries(list) {
  if (!Array.isArray(list) || !list.length || list.length > 20) return null;
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const title = feiraClip(raw.title, 80);
    const place = feiraClip(raw.place, 180);
    if (!title || !place) continue;
    let id = feiraClip(raw.id, 40).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) id = feiraSlug(title) || `rota-${out.length + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      title,
      day: feiraClip(raw.day, 40),
      place,
      note: feiraClip(raw.note, 600),
      open: raw.open !== false && raw.open !== 'false',
      min: Math.max(0, Math.min(9999, Number(raw.min) || 0)),
      fee: Math.max(0, Math.min(999, Number(raw.fee) || 0)),
      freeFrom: Math.max(0, Math.min(99999, Number(raw.freeFrom) || 0)),
    });
  }
  return out.length ? out : null;
}
function feiraDeliveriesOf(storeId) {
  if (!storeId || storeId === 'raiz') {
    const saved = feiraSanitizeDeliveries(feiraReadKey('deliveries-raiz', null));
    return saved || FEIRA_ROUTE_DEFAULTS;
  }
  const store = feiraStores().find((entry) => entry && entry.id === storeId);
  const saved = feiraSanitizeDeliveries(store && store.deliveries);
  return saved || FEIRA_ROUTE_DEFAULTS;
}

app.post('/feira/api/guest', (req, res) => {
  const code = String((req.body && req.body.code) || '');
  const entry = feiraGuestCodes.get(code);
  if (!entry || Date.now() - entry.createdAt > 60 * 1000) {
    return res.status(401).json({ error: 'Código inválido.' });
  }
  feiraGuestCodes.delete(code);
  const buyerId = `guest:${feiraClip(entry.email || entry.name || 'visitante', 100).toLowerCase()}`;
  const token = feiraIssueBuyer({ buyerId, name: entry.name, email: entry.email, admin: false });
  res.json({ name: entry.name, email: entry.email, admin: false, token, buyerId });
});

app.post('/feira/api/login', (req, res) => {
  const username = feiraClip(req.body && req.body.username, 40).toLowerCase();
  const password = String((req.body && req.body.password) || '');
  if (username === 'teste' && password === 'teste') {
    const token = feiraIssueBuyer({ buyerId: 'teste', name: 'Teste', email: 'teste@feira.local', admin: false });
    return res.json({ token, buyerId: 'teste', name: 'Teste', email: 'teste@feira.local', admin: false, role: 'buyer' });
  }
  const store = feiraStores().find((entry) => entry && entry.producer && entry.producer.username === username);
  const bcrypt = require('bcryptjs');
  if (!store || !store.producer || !store.producer.passwordHash || !bcrypt.compareSync(password, store.producer.passwordHash)) {
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }
  const token = feiraIssueBuyer({
    buyerId: `producer:${username}`,
    name: store.producer.name || store.name,
    email: '',
    role: 'producer',
    storeId: store.id,
  });
  res.json({
    token,
    buyerId: `producer:${username}`,
    name: store.producer.name || store.name,
    email: '',
    admin: false,
    role: 'producer',
    storeId: store.id,
    storeSlug: store.slug,
  });
});

app.get('/feira/api/me', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Não autenticado.' });
  const store = buyer.storeId ? feiraStoreRecord(buyer.storeId) : null;
  res.json({
    buyerId: buyer.buyerId,
    name: buyer.name,
    email: buyer.email,
    admin: !!buyer.admin,
    role: buyer.role || (buyer.admin ? 'admin' : 'buyer'),
    storeId: buyer.storeId || '',
    storeSlug: store ? store.slug : '',
  });
});

function feiraPixOf(storeId) {
  if (!storeId || storeId === 'raiz') {
    const pix = feiraReadKey('pix', null);
    return pix && typeof pix === 'object' ? pix : {};
  }
  const store = feiraStoreRecord(storeId);
  return store && store.pix && typeof store.pix === 'object' ? store.pix : {};
}
function feiraPixPublic(pix) {
  const safe = pix && typeof pix === 'object' ? pix : {};
  return {
    name: feiraClip(safe.name, 80),
    key: feiraClip(safe.key, 120),
    type: feiraClip(safe.type, 40) || 'e-mail',
  };
}
app.get('/feira/api/pix', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const store = feiraStoreRecord(feiraClip(req.query.store, 40) || 'raiz');
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
  res.json(feiraPixPublic(feiraPixOf(store.id)));
});

app.put('/feira/api/pix', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  const storeId = feiraClip(req.body && req.body.storeId, 40) || 'raiz';
  if (!feiraCanEditStore(buyer, storeId) || !feiraStoreRecord(storeId)) {
    return res.status(403).json({ error: 'Só quem cuida desta loja altera o Pix.' });
  }
  const body = req.body || {};
  const pix = {
    name: feiraClip(body.name, 80),
    key: feiraClip(body.key, 120),
    type: feiraClip(body.type, 40) || 'e-mail',
  };
  if (storeId === 'raiz') feiraWriteKey('pix', pix);
  else {
    const stores = feiraStores();
    const store = stores.find((entry) => entry && entry.id === storeId);
    if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
    store.pix = pix;
    feiraSaveStores(stores);
  }
  persist();
  res.json({ ok: true, pix });
});

app.get('/feira/api/address', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para ver o endereço.' });
  const all = feiraReadKey('addresses', {});
  const address = all && typeof all === 'object' ? all[buyer.buyerId] || null : null;
  res.json({ address });
});

app.put('/feira/api/address', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para salvar o endereço.' });
  const address = feiraAddress(req.body && req.body.address);
  if (!address) return res.status(400).json({ error: 'Preencha nome, telefone, rua, número, bairro e cidade.' });
  const all = feiraReadKey('addresses', {});
  const next = all && typeof all === 'object' ? { ...all } : {};
  next[buyer.buyerId] = address;
  feiraWriteKey('addresses', next);
  persist();
  res.json({ ok: true, address });
});

app.get('/feira/api/orders', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para ver os pedidos.' });
  const list = feiraAllOrders().filter((o) => {
    if (buyer.role === 'producer') return feiraOrderStore(o) === buyer.storeId && !o.lab;
    if (o.lab && !buyer.admin) return false;
    return buyer.admin || o.buyerId === buyer.buyerId;
  });
  res.json({ orders: list.map(feiraOrderSummary), admin: !!buyer.admin, staff: !!(buyer.admin || buyer.role === 'producer') });
});

app.get('/feira/api/orders/:id', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para ver o pedido.' });
  const order = feiraAllOrders().find((o) => o.id === req.params.id);
  const ownStore = Boolean(order && buyer.role === 'producer' && feiraOrderStore(order) === buyer.storeId && !order.lab);
  if (!order || (!buyer.admin && !ownStore && (order.buyerId !== buyer.buyerId || order.lab))) {
    return res.status(404).json({ error: 'Pedido não encontrado.' });
  }
  res.json({ order, admin: !!buyer.admin, staff: !!(buyer.admin || ownStore) });
});

app.post('/feira/api/orders', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para reservar o pedido.' });
  const body = req.body || {};
  const store = feiraStoreRecord(feiraClip(body.storeId, 40) || 'raiz');
  if (!store) return res.status(400).json({ error: 'Loja não encontrada.' });
  const route = feiraDeliveriesOf(store.id).find((entry) => entry.id === String(body.deliveryId || ''));
  if (!route || !route.open) return res.status(400).json({ error: 'Escolha uma entrega aberta.' });
  const items = feiraOrderItems(body.items, store.id);
  if (!items) return res.status(400).json({ error: 'O carrinho está vazio.' });
  const address = feiraAddress(body.address);
  if (!address) return res.status(400).json({ error: 'Preencha nome, telefone, rua, número, bairro e cidade.' });
  const products = feiraMoney(items.reduce((sum, item) => sum + item.line, 0));
  if (products < route.min) return res.status(400).json({ error: `O mínimo desta rota é R$ ${route.min.toFixed(2)}.` });
  const freight = route.freeFrom && products >= route.freeFrom ? 0 : route.fee;
  const orders = feiraOrders();
  const createdAt = new Date().toISOString();
  const order = {
    id: uuidv4(),
    number: feiraOrderNumber(feiraAllOrders()),
    createdAt,
    buyerId: buyer.buyerId,
    storeId: store.id,
    store: store.name,
    status: 'feito',
    paymentMethod: 'pix',
    paymentStatus: 'pending',
    timeline: { feito: createdAt },
    items,
    products,
    freight: feiraMoney(freight),
    contribution: 0,
    total: feiraMoney(products + freight),
    address,
    delivery: { id: String(body.deliveryId), title: route.title, place: route.place, day: route.day || '', method: 'Entrega' },
    stage: 'separar',
    marks: {},
    receipt: null,
  };
  orders.unshift(order);
  feiraSaveOrders(orders);
  const book = feiraReadKey('addresses', {});
  const next = book && typeof book === 'object' ? { ...book } : {};
  next[buyer.buyerId] = address;
  feiraWriteKey('addresses', next);
  persist();
  res.json({ ok: true, order: feiraOrderSummary(order) });
});

app.patch('/feira/api/orders/:id', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer) return res.status(401).json({ error: 'Entre para atualizar o pedido.' });
  const live = feiraOrders();
  const history = feiraHistory();
  let order = live.find((o) => o.id === req.params.id);
  const inHistory = !order;
  if (!order) order = history.find((o) => o.id === req.params.id);
  const ownStore = Boolean(order && buyer.role === 'producer' && feiraOrderStore(order) === buyer.storeId && !order.lab);
  if (!order || (!buyer.admin && !ownStore && (order.buyerId !== buyer.buyerId || order.lab))) {
    return res.status(404).json({ error: 'Pedido não encontrado.' });
  }
  const body = req.body || {};
  if (body.status != null) {
    if (!buyer.admin && !ownStore) return res.status(403).json({ error: 'Só a banca altera o status.' });
    if (!['feito', 'preparado', 'entregue'].includes(body.status)) return res.status(400).json({ error: 'Status inválido.' });
    order.status = body.status;
    if (body.status === 'entregue') {
      order.stage = 'entregue';
      feiraStamp(order, 'entregue');
    } else if (body.status === 'feito') {
      order.stage = 'separar';
      order.marks = {};
      order.archived = false;
      order.timeline = { feito: order.createdAt || new Date().toISOString() };
    } else if (body.status === 'preparado' && order.stage !== 'entrega') {
      order.stage = 'entregar';
      feiraStamp(order, 'separado');
    }
  }
  if (body.paymentStatus != null) {
    if (!buyer.admin && !ownStore) return res.status(403).json({ error: 'Só a banca marca o Pix.' });
    if (!['pending', 'paid', 'refused'].includes(body.paymentStatus)) return res.status(400).json({ error: 'Pagamento inválido.' });
    order.paymentStatus = body.paymentStatus;
  }
  if (body.receipt !== undefined) {
    if (body.receipt === null || body.receipt === '') {
      order.receipt = null;
    } else {
      const receipt = String(body.receipt);
      const ok = receipt.startsWith('data:image/') || receipt.startsWith('data:application/pdf');
      if (!ok || receipt.length > 420000) {
        return res.status(400).json({ error: 'O comprovante precisa ser uma imagem ou PDF de até 300 KB.' });
      }
      order.receipt = receipt;
      if (feiraPayStatus(order.paymentStatus) !== 'paid') order.paymentStatus = 'pending';
    }
  }
  if (inHistory) feiraWriteKey('orders-history', history);
  else feiraWriteKey('orders', live);
  persist();
  res.json({ ok: true, order });
});

function feiraStageOf(order) {
  if (['separar', 'entregar', 'entrega', 'entregue'].includes(order.stage)) return order.stage;
  if (order.status === 'entregue') return 'entregue';
  if (order.status === 'preparado') return 'entregar';
  return 'separar';
}
function feiraMarks(order) {
  if (!order.marks || typeof order.marks !== 'object' || Array.isArray(order.marks)) order.marks = {};
  return order.marks;
}
function feiraHarvestAll() {
  const raw = feiraReadKey('harvest', {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const values = Object.values(raw);
  const legacy = values.length > 0 && values.every((row) => row && typeof row === 'object' && !Array.isArray(row) && ('on' in row || 'have' in row));
  return legacy ? { raiz: raw } : raw;
}
function feiraHarvest(storeId) {
  const book = feiraHarvestAll()[storeId || 'raiz'];
  return book && typeof book === 'object' && !Array.isArray(book) ? book : {};
}
function feiraSaveHarvest(storeId, book) {
  const all = feiraHarvestAll();
  all[storeId || 'raiz'] = book;
  feiraWriteKey('harvest', all);
}
function feiraInStore(order, storeId) {
  return feiraOrderStore(order) === (storeId || 'raiz') && !order.archived;
}
function feiraDemand(orders, productId, storeId) {
  return orders.reduce((sum, order) => {
    if (!feiraInStore(order, storeId) || feiraStageOf(order) === 'entregue') return sum;
    const item = (order.items || []).find((entry) => entry.id === productId);
    return sum + (item ? Number(item.qty) || 0 : 0);
  }, 0);
}
function feiraSplit(order, item) {
  const qty = Number(item.qty) || 0;
  const mark = (order.marks || {})[item.id];
  if (mark && typeof mark === 'object') {
    let s = Math.max(0, Math.round(Number(mark.s) || 0));
    let f = Math.max(0, Math.round(Number(mark.f) || 0));
    if (s + f > qty) {
      s = Math.min(s, qty);
      f = qty - s;
    }
    return { s, f, done: qty > 0 && s + f === qty };
  }
  if (mark === 'separado') return { s: qty, f: 0, done: qty > 0 };
  if (mark === 'falta') return { s: 0, f: qty, done: qty > 0 };
  return { s: 0, f: 0, done: false };
}
function feiraHave(orders, productId, storeId) {
  const row = feiraHarvest(storeId)[productId] || {};
  if (!row.on) return 0;
  const demand = feiraDemand(orders, productId, storeId);
  return Math.max(0, Math.min(demand, Math.round(Number(row.have) || 0)));
}
function feiraUsed(orders, productId, exceptId, storeId) {
  return orders.reduce((sum, order) => {
    if (order.id === exceptId || !feiraInStore(order, storeId)) return sum;
    if (!['entregar', 'entrega'].includes(feiraStageOf(order))) return sum;
    const item = (order.items || []).find((entry) => entry.id === productId);
    return sum + (item ? feiraSplit(order, item).s : 0);
  }, 0);
}
function feiraApplySplit(orders, order, item, mode) {
  const qty = Number(item.qty) || 0;
  const storeId = feiraOrderStore(order);
  const room = Math.max(0, feiraHave(orders, item.id, storeId) - feiraUsed(orders, item.id, order.id, storeId));
  let s = 0;
  let f = 0;
  if (mode === 'separado') {
    s = Math.min(qty, room);
    f = qty - s;
  } else if (mode === 'falta') {
    f = qty;
  }
  const marks = feiraMarks(order);
  if (!s && !f) delete marks[item.id];
  else marks[item.id] = { s, f };
  return { s, f, short: mode === 'separado' && s < qty };
}
function feiraTriageView(order) {
  const address = order.address || {};
  return {
    id: order.id,
    number: order.number,
    buyerId: order.buyerId || '',
    storeId: feiraOrderStore(order),
    store: order.store || '',
    status: order.status,
    paymentStatus: feiraPayStatus(order.paymentStatus),
    stage: feiraStageOf(order),
    archived: Boolean(order.archived),
    total: order.total,
    products: order.products,
    freight: order.freight,
    address: {
      name: address.name || '',
      phone: address.phone || '',
      city: address.city || '',
      state: address.state || '',
      street: address.street || '',
      number: address.number || '',
      district: address.district || '',
      complement: address.complement || '',
    },
    items: (order.items || []).map((item) => {
      const split = feiraSplit(order, item);
      return {
        id: item.id,
        name: item.name,
        unit: item.unit,
        qty: item.qty,
        line: item.line,
        separado: split.s,
        falta: split.f,
        mark: !split.done ? '' : (split.s && !split.f ? 'separado' : (!split.s && split.f ? 'falta' : 'parcial')),
      };
    }),
  };
}
function feiraTriageStore(buyer, requested) {
  if (!buyer) return '';
  if (buyer.role === 'producer') return buyer.storeId;
  return feiraClip(requested, 40) || 'raiz';
}
function feiraTriagePayload(orders, storeId) {
  return {
    ok: true,
    storeId: storeId || 'raiz',
    orders: orders.filter((order) => feiraInStore(order, storeId)).map(feiraTriageView),
    harvest: feiraHarvest(storeId),
  };
}
function feiraOrderReady(order, stage) {
  const items = order.items || [];
  if (!items.length) return false;
  if (stage === 'separar') {
    const book = feiraHarvest(feiraOrderStore(order));
    return items.every((item) => book[item.id] && book[item.id].on);
  }
  if (stage === 'entregar') return items.every((item) => feiraSplit(order, item).done);
  return false;
}
function feiraStaff(buyer) {
  return Boolean(buyer && (buyer.admin || buyer.role === 'producer'));
}
function feiraOwnsOrder(buyer, order) {
  if (!buyer || !order) return false;
  if (buyer.admin) return true;
  return buyer.role === 'producer' && feiraOrderStore(order) === buyer.storeId;
}

app.get('/feira/api/triage', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!feiraStaff(buyer)) return res.status(403).json({ error: 'Só a banca vê a triagem.' });
  const storeId = feiraTriageStore(buyer, req.query.store);
  if (!feiraStoreRecord(storeId)) return res.status(404).json({ error: 'Loja não encontrada.' });
  res.json(feiraTriagePayload(feiraOrders(), storeId));
});

app.post('/feira/api/triage', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!feiraStaff(buyer)) return res.status(403).json({ error: 'Só a banca mexe na triagem.' });
  const body = req.body || {};
  const op = feiraClip(body.op, 20);
  const storeId = feiraTriageStore(buyer, body.storeId);
  if (!feiraStoreRecord(storeId)) return res.status(404).json({ error: 'Loja não encontrada.' });
  const orders = feiraOrders();
  if (op === 'stock') {
    const productId = feiraClip(body.productId, 80);
    const demand = feiraDemand(orders, productId, storeId);
    if (!productId || !demand) return res.status(400).json({ error: 'Esse produto não está nas encomendas.' });
    const book = feiraHarvest(storeId);
    book[productId] = {
      have: Math.max(0, Math.min(demand, Math.round(Number(body.have) || 0))),
      on: Boolean(body.on),
    };
    feiraSaveHarvest(storeId, book);
  } else if (op === 'stock-all') {
    const on = Boolean(body.on);
    const book = {};
    const ids = new Set();
    for (const order of orders) {
      if (!feiraInStore(order, storeId) || feiraStageOf(order) === 'entregue') continue;
      for (const item of order.items || []) ids.add(item.id);
    }
    for (const id of ids) book[id] = { have: on ? feiraDemand(orders, id, storeId) : 0, on };
    feiraSaveHarvest(storeId, book);
  } else if (op === 'line') {
    const order = orders.find((entry) => entry.id === body.orderId);
    if (!order || !feiraOwnsOrder(buyer, order) || feiraStageOf(order) !== 'entregar') return res.status(404).json({ error: 'Cesta não está em A entregar.' });
    const item = (order.items || []).find((entry) => entry.id === feiraClip(body.itemId, 80));
    if (!item) return res.status(400).json({ error: 'Item inválido.' });
    const mark = body.mark === 'separado' || body.mark === 'falta' ? body.mark : '';
    feiraApplySplit(orders, order, item, mark);
  } else if (op === 'pack-all') {
    const order = orders.find((entry) => entry.id === body.orderId);
    if (!order || !feiraOwnsOrder(buyer, order) || feiraStageOf(order) !== 'entregar') return res.status(404).json({ error: 'Cesta não está em A entregar.' });
    for (const item of order.items || []) feiraApplySplit(orders, order, item, 'separado');
  } else if (op === 'advance') {
    const ids = new Set(Array.isArray(body.orderIds) ? body.orderIds.map((id) => String(id)) : []);
    if (!ids.size) return res.status(400).json({ error: 'Nenhuma cesta pronta.' });
    for (const order of orders) {
      if (!ids.has(order.id) || !feiraOwnsOrder(buyer, order) || !feiraInStore(order, storeId)) continue;
      const stage = feiraStageOf(order);
      if (!feiraOrderReady(order, stage)) continue;
      if (stage === 'separar') {
        order.stage = 'entregar';
        order.status = 'preparado';
        feiraStamp(order, 'separado');
      } else if (stage === 'entregar') {
        order.stage = 'entrega';
        order.status = 'preparado';
        feiraStamp(order, 'caminho');
      }
    }
  } else if (op === 'deliver') {
    const ids = new Set(Array.isArray(body.orderIds) ? body.orderIds.map((id) => String(id)) : []);
    if (!ids.size) return res.status(400).json({ error: 'Escolha quem foi entregue.' });
    for (const order of orders) {
      if (!ids.has(order.id) || !feiraOwnsOrder(buyer, order) || feiraStageOf(order) !== 'entrega') continue;
      order.stage = 'entregue';
      order.status = 'entregue';
      feiraStamp(order, 'entregue');
    }
  } else if (op === 'archive') {
    const ids = new Set(Array.isArray(body.orderIds) ? body.orderIds.map((id) => String(id)) : []);
    if (!ids.size) return res.status(400).json({ error: 'Escolha os pedidos para arquivar.' });
    for (const order of orders) {
      if (!ids.has(order.id) || !feiraOwnsOrder(buyer, order) || feiraStageOf(order) !== 'entregue') continue;
      order.archived = true;
      order.archivedAt = new Date().toISOString();
    }
  } else {
    return res.status(400).json({ error: 'Ação inválida.' });
  }
  feiraSaveOrders(orders);
  persist();
  res.json(feiraTriagePayload(orders, storeId));
});

const FEIRA_LAB_IDS = ['teste', 'teste1', 'teste2', 'teste3', 'teste4', 'teste5'];
const FEIRA_GREEN_IDS = new Set([
  'lingua-vaca', 'espinafre', 'couve-manteiga', 'tomate-cereja', 'alface-crespa',
  'cheiro-verde', 'limao-siciliano', 'manjericao', 'cenoura', 'feijao-carioca', 'muda-alecrim',
]);
function feiraLabDefaults() {
  const blank = { email: '', cep: '', complement: '', recipient: '', deliveryType: 'residence' };
  return [
    { id: 'teste', name: 'Teste', count: 4, address: { ...blank, name: 'Teste', phone: '(73) 99999-0000', street: 'Rua do Teste', number: '10', district: 'Centro', city: 'Porto Seguro', state: 'BA' } },
    { id: 'teste1', name: 'Teste 1', count: 4, address: { ...blank, name: 'Teste 1', phone: '(35) 99001-0001', street: 'R. Costa Guedes', number: '73', district: 'Centro', city: 'Caxambu', state: 'MG' } },
    { id: 'teste2', name: 'Teste 2', count: 4, address: { ...blank, name: 'Teste 2', phone: '(35) 99001-0002', street: 'R. Manoel Camilo Domingos', number: '10', district: 'Centro', city: 'Caxambu', state: 'MG' } },
    { id: 'teste3', name: 'Teste 3', count: 4, address: { ...blank, name: 'Teste 3', phone: '(35) 99001-0003', street: 'R. Bahia', number: '2', district: 'Centro', city: 'Caxambu', state: 'MG' } },
    { id: 'teste4', name: 'Teste 4', count: 4, address: { ...blank, name: 'Teste 4', phone: '(35) 99001-0004', street: 'Av. Irmã Edigna Schindler', number: '139', district: 'Centro', city: 'Baependi', state: 'MG' } },
    { id: 'teste5', name: 'Teste 5', count: 4, address: { ...blank, name: 'Teste 5', phone: '(35) 99001-0005', street: 'R. José Pelúcio', number: '56', district: 'Centro', city: 'Baependi', state: 'MG' } },
  ];
}
function feiraGreenIds() {
  const catalog = feiraReadKey('catalog', null);
  if (Array.isArray(catalog) && catalog.length) {
    return new Set(catalog.filter((p) => p && p.section === 'hortalicas' && p.active !== false && Number(p.stock) > 0).map((p) => p.id));
  }
  return FEIRA_GREEN_IDS;
}
function feiraLabPeople(raw) {
  const saved = Array.isArray(raw) ? raw : feiraReadKey('lab', []);
  const byId = new Map((Array.isArray(saved) ? saved : []).filter((p) => p && FEIRA_LAB_IDS.includes(p.id)).map((p) => [p.id, p]));
  return feiraLabDefaults().map((base) => {
    const over = byId.get(base.id);
    if (!over) return base;
    const count = Math.max(1, Math.min(12, Math.round(Number(over.count) || base.count)));
    const address = feiraAddress({ ...base.address, ...(over.address || {}), name: (over.address && over.address.name) || base.address.name });
    return { id: base.id, name: base.name, count, address: address || base.address };
  });
}
function feiraLabPayload(people) {
  const greens = feiraGreenIds();
  const open = feiraOrders().filter((order) => order.lab && feiraStageOf(order) !== 'entregue');
  return {
    greens: greens.size,
    people: people.map((person) => ({
      ...person,
      orders: open.filter((order) => order.buyerId === person.id).map((order) => ({
        id: order.id,
        number: order.number,
        stage: feiraStageOf(order),
        total: order.total,
        items: (order.items || []).map((item) => ({ name: item.name, unit: item.unit, qty: item.qty })),
      })),
    })),
  };
}
function feiraSaveLab(people) {
  feiraWriteKey('lab', people.map((person) => ({ id: person.id, count: person.count, address: person.address })));
}

app.get('/feira/api/lab', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só a banca testa a triagem.' });
  res.json(feiraLabPayload(feiraLabPeople()));
});

app.put('/feira/api/lab', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só a banca testa a triagem.' });
  const people = feiraLabPeople(req.body && req.body.people);
  feiraSaveLab(people);
  persist();
  res.json({ ok: true, ...feiraLabPayload(people) });
});

app.post('/feira/api/lab/generate', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só a banca testa a triagem.' });
  const people = feiraLabPeople(req.body && req.body.people);
  const greens = feiraGreenIds();
  if (!greens.size) return res.status(400).json({ error: 'Não há hortaliça com estoque.' });
  const incoming = new Map((Array.isArray(req.body && req.body.people) ? req.body.people : []).map((person) => [person && person.id, person]));
    const orders = feiraOrders();
  const numbered = feiraAllOrders();
  const created = [];
  for (const person of people) {
    const raw = incoming.get(person.id) || {};
    const sent = Array.isArray(raw.items) ? raw.items : [];
    const picked = [];
    const seen = new Set();
    for (const line of sent) {
      const id = feiraClip(line && line.id, 80);
      if (!id || seen.has(id) || !greens.has(id)) continue;
      seen.add(id);
      picked.push({ id, qty: 1, name: line.name, unit: line.unit, price: line.price });
      if (picked.length >= person.count) break;
    }
    if (picked.length < person.count) {
      return res.status(400).json({ error: `${person.name} precisa de ${person.count} hortaliças e só há ${Math.max(picked.length, greens.size)} com estoque.` });
    }
    const items = feiraOrderItems(picked);
    if (!items || items.length !== person.count) {
      return res.status(400).json({ error: `Não foi possível montar a cesta de ${person.name}.` });
    }
    const products = feiraMoney(items.reduce((sum, item) => sum + item.line, 0));
    const order = {
      id: uuidv4(),
      number: feiraOrderNumber(numbered),
      createdAt: new Date().toISOString(),
      buyerId: person.id,
      storeId: 'raiz',
      store: 'Raiz da Mantiqueira',
      status: 'feito',
      paymentMethod: 'pix',
      paymentStatus: 'pending',
      timeline: { feito: new Date().toISOString() },
      items,
      products,
      freight: 0,
      contribution: 0,
      total: products,
      address: person.address,
      delivery: {
        id: 'lab',
        title: 'Entrega de teste',
        place: `${person.address.city} - ${person.address.state}`,
        method: 'Entrega',
      },
      stage: 'separar',
      marks: {},
      receipt: null,
      lab: true,
    };
    orders.unshift(order);
    numbered.unshift(order);
    created.push(order.number);
  }
  feiraSaveOrders(orders);
  feiraSaveLab(people);
  persist();
  res.json({ ok: true, created, ...feiraLabPayload(people) });
});

app.delete('/feira/api/lab/orders', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só a banca testa a triagem.' });
  const orders = feiraOrders();
  const kept = orders.filter((order) => !order.lab);
  feiraWriteKey('orders', kept);
  feiraWriteKey('orders-history', feiraHistory().filter((order) => !order.lab));
  persist();
  res.json({ ok: true, removed: orders.length - kept.length, ...feiraLabPayload(feiraLabPeople()) });
});

function feiraProducerName(value) {
  const username = feiraClip(value, 32).toLowerCase();
  if (!/^[a-z][a-z0-9._-]{2,31}$/.test(username)) return '';
  if (['teste', 'msb', 'admin', 'raiz'].includes(username)) return '';
  return username;
}
app.get('/feira/api/stores', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só o admin vê as lojas.' });
  const stores = [feiraStorePublic(feiraStoreRecord('raiz'))].concat(feiraStores().map(feiraStorePublic));
  res.json({ stores });
});
app.post('/feira/api/stores', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só o admin abre uma loja.' });
  const body = req.body || {};
  const name = feiraClip(body.name, 80);
  const city = feiraClip(body.city, 80);
  const username = feiraProducerName(body.username);
  const password = String(body.password || '');
  if (!name || !city) return res.status(400).json({ error: 'Dê nome e cidade para a loja.' });
  if (!username) return res.status(400).json({ error: 'O usuário do produtor precisa começar com letra e ter pelo menos 3 caracteres.' });
  if (password.length < 4 || password.length > 80) return res.status(400).json({ error: 'A senha precisa ter entre 4 e 80 caracteres.' });
  const stores = feiraStores();
  if (stores.some((store) => store.producer && store.producer.username === username)) {
    return res.status(400).json({ error: 'Esse usuário já cuida de uma loja.' });
  }
  let slug = feiraSlug(body.slug || name);
  if (!slug || slug === 'raiz') slug = `loja-${username}`;
  if (stores.some((store) => store.slug === slug || store.id === slug)) slug = `${slug}-${stores.length + 1}`.slice(0, 40);
  const products = sanitizeFeiraProducts(body.products) || sanitizeFeiraProducts(feiraCatalogOf('raiz') || []);
  if (!products || !products.length) return res.status(400).json({ error: 'A cópia da banca veio vazia.' });
  const clean = products.map((product) => ({ ...product, thumb: undefined }));
  const bcrypt = require('bcryptjs');
  const store = {
    id: slug,
    slug,
    name,
    city,
    phone: feiraClip(body.phone, 30),
    email: '',
    whatsapp: feiraClip(body.whatsapp, 20).replace(/\D/g, ''),
    template: false,
    pix: { name: '', key: '', type: 'e-mail' },
    producer: { username, name: feiraClip(body.producerName, 80) || name, passwordHash: bcrypt.hashSync(password, 10) },
  };
  stores.push(store);
  feiraSaveStores(stores);
  feiraSaveCatalog(store.id, clean);
  persist();
  res.json({ ok: true, store: feiraStorePublic(store) });
});
app.delete('/feira/api/stores/:id', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  if (!buyer || !buyer.admin) return res.status(403).json({ error: 'Só o admin remove uma loja.' });
  const storeId = feiraSlug(req.params.id);
  if (!storeId || storeId === 'raiz') return res.status(400).json({ error: 'A banca modelo fica.' });
  const stores = feiraStores().filter((store) => store && store.id !== storeId);
  feiraSaveStores(stores);
  const catalogs = feiraReadKey('catalogs', {});
  if (catalogs && typeof catalogs === 'object') {
    delete catalogs[storeId];
    feiraWriteKey('catalogs', catalogs);
  }
  const harvest = feiraHarvestAll();
  if (harvest[storeId]) {
    delete harvest[storeId];
    feiraWriteKey('harvest', harvest);
  }
  persist();
  res.json({ ok: true });
});
app.get('/feira/api/deliveries', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const store = feiraStoreRecord(feiraClip(req.query.store, 40) || 'raiz');
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
  res.json({ deliveries: feiraDeliveriesOf(store.id) });
});
app.put('/feira/api/deliveries', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  const storeId = feiraClip(req.body && req.body.storeId, 40) || 'raiz';
  if (!feiraCanEditStore(buyer, storeId) || !feiraStoreRecord(storeId)) {
    return res.status(403).json({ error: 'Só quem cuida desta loja altera a entrega.' });
  }
  const deliveries = feiraSanitizeDeliveries(req.body && req.body.deliveries);
  if (!deliveries) return res.status(400).json({ error: 'Cadastre ao menos um bairro com taxa e dia.' });
  if (storeId === 'raiz') feiraWriteKey('deliveries-raiz', deliveries);
  else {
    const stores = feiraStores();
    const store = stores.find((entry) => entry && entry.id === storeId);
    if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
    store.deliveries = deliveries;
    feiraSaveStores(stores);
  }
  persist();
  res.json({ ok: true, deliveries });
});
app.put('/feira/api/store', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  const body = req.body || {};
  const storeId = feiraClip(body.id, 40) || 'raiz';
  if (!feiraCanEditStore(buyer, storeId)) return res.status(403).json({ error: 'Só quem cuida desta loja altera os dados.' });
  const name = feiraClip(body.name, 80);
  const city = feiraClip(body.city, 80);
  if (!name || !city) return res.status(400).json({ error: 'Nome e cidade são obrigatórios.' });
  const phone = feiraClip(body.phone, 30);
  const whatsapp = feiraClip(body.whatsapp, 20).replace(/\D/g, '');
  if (storeId === 'raiz') {
    const current = feiraStoreRecord('raiz');
    feiraWriteKey('store-raiz', { name, city, phone: phone || current.phone, email: current.email, whatsapp: whatsapp || current.whatsapp });
    persist();
    return res.json({ ok: true, store: feiraStorePublic(feiraStoreRecord('raiz')) });
  }
  const stores = feiraStores();
  const store = stores.find((entry) => entry && entry.id === storeId);
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
  store.name = name;
  store.city = city;
  store.phone = phone;
  store.whatsapp = whatsapp;
  feiraSaveStores(stores);
  const orders = feiraOrders();
  const history = feiraHistory();
  let touched = false;
  let touchedHistory = false;
  for (const order of orders) {
    if (feiraOrderStore(order) === store.id) {
      order.store = name;
      touched = true;
    }
  }
  for (const order of history) {
    if (feiraOrderStore(order) === store.id) {
      order.store = name;
      touchedHistory = true;
    }
  }
  if (touched) feiraWriteKey('orders', orders);
  if (touchedHistory) feiraWriteKey('orders-history', history);
  persist();
  res.json({ ok: true, store: feiraStorePublic(store) });
});
app.post('/feira/api/thumb', (req, res) => {
  const buyer = feiraBuyerFromReq(req);
  const body = req.body || {};
  const storeId = feiraClip(body.storeId, 40) || 'raiz';
  if (!feiraCanEditStore(buyer, storeId) || !feiraStoreRecord(storeId)) {
    return res.status(403).json({ error: 'Só quem cuida desta loja põe foto.' });
  }
  const productId = feiraSlug(body.productId);
  if (!productId) return res.status(400).json({ error: 'Produto inválido.' });
  const raw = String(body.jpeg || '');
  const b64 = raw.includes(',') ? raw.slice(raw.indexOf(',') + 1) : raw;
  let bytes;
  try { bytes = Buffer.from(b64, 'base64'); } catch { bytes = Buffer.alloc(0); }
  if (bytes.length < 32 || bytes.length > 120000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return res.status(400).json({ error: 'A foto precisa ser um JPEG leve, de até 120 KB.' });
  }
  const dir = path.join(__dirname, 'data', 'feira-thumbs', storeId);
  fs.mkdirSync(dir, { recursive: true });
  const file = `${productId}.jpg`;
  fs.writeFileSync(path.join(dir, file), bytes);
  const thumb = `/feira/thumbs/${storeId}/${file}?v=${Date.now()}`;
  const products = feiraCatalogOf(storeId);
  if (Array.isArray(products)) {
    const product = products.find((entry) => entry && entry.id === productId);
    if (product) {
      product.thumb = thumb;
      feiraSaveCatalog(storeId, products);
      persist();
    }
  }
  res.json({ ok: true, thumb });
});
app.get('/feira/thumbs/:storeId/:file', (req, res) => {
  const storeId = feiraSlug(req.params.storeId);
  const file = String(req.params.file || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');
  if (!storeId || !/^[a-z0-9-]+\.jpg$/.test(file)) return res.status(404).end();
  const root = path.join(__dirname, 'data', 'feira-thumbs');
  const full = path.join(root, storeId, file);
  if (!full.startsWith(root)) return res.status(404).end();
  res.set('Cache-Control', 'public, max-age=86400');
  res.sendFile(full, (err) => { if (err) res.status(404).end(); });
});

app.get(['/feira', '/feira/'], feiraGuard, (_req, res) => sendFeiraIndex(res));
app.use('/feira', feiraGuard, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
}, express.static(FEIRA_DIR, { index: false }), (req, res) => {
  if (req.method === 'GET') return sendFeiraIndex(res);
  return res.status(404).end();
});

app.use(express.static(path.join(__dirname, 'public')));

// ── Rate limiter (in-memory, per IP) ──

const _rateBuckets = {};

function rateLimit(key, maxAttempts, windowMs) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const bucketKey = `${key}:${ip}`;
    const now = Date.now();
    if (!_rateBuckets[bucketKey]) _rateBuckets[bucketKey] = [];
    _rateBuckets[bucketKey] = _rateBuckets[bucketKey].filter(t => t > now - windowMs);
    if (_rateBuckets[bucketKey].length >= maxAttempts) {
      const retryAfter = Math.ceil((windowMs - (now - _rateBuckets[bucketKey][0])) / 1000);
      return res.status(429).json({ error: `Muitas tentativas. Tente novamente em ${retryAfter}s.`, retryAfter });
    }
    _rateBuckets[bucketKey].push(now);
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const key of Object.keys(_rateBuckets)) {
    _rateBuckets[key] = _rateBuckets[key].filter(t => t > now - 3600000);
    if (_rateBuckets[key].length === 0) delete _rateBuckets[key];
  }
}, 10 * 60 * 1000);

const loginLimiter = rateLimit('login', 10, 15 * 60 * 1000);
const registerLimiter = rateLimit('register', 5, 60 * 60 * 1000);
const resetLimiter = rateLimit('reset', 5, 15 * 60 * 1000);
const messageLimiter = rateLimit('message', 10, 15 * 60 * 1000);
const checkEmailLimiter = rateLimit('checkEmail', 15, 15 * 60 * 1000);

// ALS / GeoTrees shared tile registry (lab PCs → leucaena.earth as source of truth)
const { mountAlsRoutes } = require('./als-registry');
mountAlsRoutes(app, { rateLimitFn: rateLimit });

const MSG_SUBJECT_MAX = 200;
const MSG_BODY_MAX = 2000;
const MSG_COOLDOWN_MS = 10000;
const MSG_DAILY_CONTRIBUTOR = 20;
const MSG_DAILY_ADMIN = 100;

function checkMessageLimits(username) {
  const last = queryOne('SELECT created_at FROM messages WHERE sender = ? ORDER BY id DESC LIMIT 1', [username]);
  if (last) {
    const elapsed = Date.now() - new Date(last.created_at).getTime();
    if (elapsed < MSG_COOLDOWN_MS) {
      const wait = Math.ceil((MSG_COOLDOWN_MS - elapsed) / 1000);
      return { error: `Aguarde ${wait}s antes de enviar outra mensagem.`, retryAfter: wait };
    }
  }
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const row = queryOne('SELECT COUNT(*) as cnt FROM messages WHERE sender = ? AND created_at >= ?', [username, todayStart.toISOString()]);
  const count = row ? row.cnt : 0;
  const dailyMax = isAdmin(username) ? MSG_DAILY_ADMIN : MSG_DAILY_CONTRIBUTOR;
  if (count >= dailyMax) {
    return { error: `Limite diário de ${dailyMax} mensagens atingido.` };
  }
  return null;
}

const MSG_IMG_REGEX = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MSG_IMG_MAX_CHARS = 300000;
const MSG_IMG_MAX_COUNT = 2;

function validateMessageImages(images) {
  if (!images || (Array.isArray(images) && images.length === 0)) return [];
  if (!Array.isArray(images)) throw new Error('images must be an array');
  if (images.length > MSG_IMG_MAX_COUNT) throw new Error(`Máximo de ${MSG_IMG_MAX_COUNT} imagens por mensagem`);
  const clean = [];
  for (const img of images) {
    if (typeof img !== 'string') throw new Error('Invalid image data');
    if (img.length > MSG_IMG_MAX_CHARS) throw new Error('Imagem muito grande (máx. ~200KB cada)');
    if (!MSG_IMG_REGEX.test(img)) throw new Error('Formato de imagem inválido');
    clean.push(img);
  }
  return clean;
}

function stripHtmlTags(html) {
  return html.replace(/<[^>]*>/g, '').trim();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sanitizeMessageHtml(html) {
  if (!html) return '';
  let s = html;
  s = s.replace(/<(script|style|iframe|object|embed|form|input|textarea|select|button)\b[^]*?<\/\1>/gi, '');
  s = s.replace(/<(script|style|iframe|object|embed|form|input|textarea|select|button)\b[^>]*\/?>/gi, '');
  s = s.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '');
  s = s.replace(/javascript\s*:/gi, '');
  return s;
}

function validateMessageText(subject, body) {
  if (!subject || !body) return 'subject and body are required';
  if (typeof subject !== 'string' || typeof body !== 'string') return 'subject and body must be strings';
  if (subject.trim().length === 0) return 'subject cannot be empty';
  const textLen = stripHtmlTags(body).length;
  if (textLen === 0) return 'body cannot be empty';
  if (subject.trim().length > MSG_SUBJECT_MAX) return `Assunto deve ter no máximo ${MSG_SUBJECT_MAX} caracteres`;
  if (textLen > MSG_BODY_MAX) return `Mensagem deve ter no máximo ${MSG_BODY_MAX} caracteres`;
  return null;
}

// ── Password reset tokens (in-memory, expire in 30 min) ──

const resetTokens = new Map();
const RESET_TOKEN_TTL = 30 * 60 * 1000;
/** Unverified local accounts older than this are removed (contributors only). */
const UNVERIFIED_ACCOUNT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const connectedUsers = new Map();

function getUniqueUsers() {
  const byUsername = new Map();
  for (const user of connectedUsers.values()) {
    const existing = byUsername.get(user.username);
    if (!existing) {
      byUsername.set(user.username, { ...user });
    } else {
      if (user.editingCell && !existing.editingCell) {
        existing.editingCell = user.editingCell;
      }
      if (user.activity && !existing.activity) {
        existing.activity = user.activity;
      }
      if (user.locationState && !existing.locationState) {
        existing.locationState = user.locationState;
      }
    }
  }
  const result = [];
  for (const u of byUsername.values()) {
    const dbUser = queryOne('SELECT role FROM users WHERE username = ?', [u.username]);
    if (dbUser && dbUser.role === 'tester') continue;
    if (u.editingCell) {
      const cell = queryOne('SELECT grid_id, fid FROM grid_cells WHERE id = ?', [u.editingCell]);
      u.editingCellName = cell ? (cell.grid_id || String(cell.fid)) : String(u.editingCell);
      const stateRow = queryOne('SELECT state FROM grid_cell_states WHERE grid_cell_id = ? LIMIT 1', [u.editingCell]);
      u.editingCellState = stateRow ? stateRow.state : null;
    }
    result.push(u);
  }
  return result;
}

function userHasOtherSockets(socketId, username) {
  for (const [sid, u] of connectedUsers.entries()) {
    if (sid !== socketId && u.username === username) return true;
  }
  return false;
}

const sessions = new Map();
const oauthCodes = new Map();
const LOCK_TIMEOUT_MS = 30 * 60 * 1000;
// Role ladder: superadmin > admin > team > contributor > tester; testers use tester_mode as their effective role for caps.
function getUserRole(username) {
  const user = queryOne('SELECT role FROM users WHERE username = ?', [username]);
  return (user && user.role) || 'contributor';
}
function getEffectiveRole(username) {
  const role = getUserRole(username);
  if (role === 'tester') {
    const user = queryOne('SELECT tester_mode FROM users WHERE username = ?', [username]);
    return (user && user.tester_mode) || 'contributor';
  }
  return role;
}
function isSuperAdmin(username) { return getUserRole(username) === 'superadmin'; }
function isAdmin(username) { const r = getUserRole(username); return r === 'admin' || r === 'superadmin'; }
function getSuperAdminUsernames() {
  return queryAll("SELECT username FROM users WHERE role = 'superadmin'").map(u => u.username);
}
function isTeamOrAbove(username) {
  const eff = getEffectiveRole(username);
  return eff === 'superadmin' || eff === 'admin' || eff === 'team';
}
function canDeleteMask(username, maskCreator) {
  // team+ (team, admin, superadmin) podem remover qualquer máscara como
  // parte do fluxo de curadoria/QC; contributors só removem as próprias.
  if (isTeamOrAbove(username)) return true;
  return maskCreator === username;
}

// Notify superadmins via email when an admin (non-superadmin) performs sensitive actions
// Actions: password_change, username_change, user_deactivate, user_reactivate
async function notifySuperAdminsOfAdminAction(actorUsername, actionLabel, targetUsername, extraInfo) {
  if (!resend) return;
  if (isSuperAdmin(actorUsername)) return;
  const saEmails = queryAll("SELECT email FROM users WHERE role = 'superadmin' AND email IS NOT NULL AND email != ''").map(u => u.email);
  if (saEmails.length === 0) return;
  const subject = `[Leucaena.Earth] Admin action: ${actionLabel}`;
  const html = `<p>O admin <strong>${escapeHtml(actorUsername)}</strong> realizou a seguinte ação:</p>
    <p><strong>${escapeHtml(actionLabel)}</strong> no usuário <strong>${escapeHtml(targetUsername)}</strong></p>
    ${extraInfo ? `<p>Detalhes: ${escapeHtml(extraInfo)}</p>` : ''}
    <p style="font-size:13px;color:#64748b;">Esta notificação é automática. Apenas admins (não super admins) geram esta notificação.</p>`;
  for (const email of saEmails) {
    try { await resend.emails.send({ from: RESEND_FROM, to: email, subject, html }); } catch (e) { /* ignore */ }
  }
}

const bcrypt = require('bcryptjs');
const PASSWORD_SALT = process.env.PASSWORD_SALT || 'default_salt';
const BCRYPT_ROUNDS = 10;

function hashPasswordLegacy(password) {
  return crypto.createHash('sha256').update(password + PASSWORD_SALT).digest('hex');
}

function hashPassword(password) {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

function verifyPassword(password, storedHash) {
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$')) {
    return bcrypt.compareSync(password, storedHash);
  }
  return hashPasswordLegacy(password) === storedHash;
}

function needsRehash(storedHash) {
  return !(storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$'));
}

// ── Phase 8 — Activity log retention ──
// Default: 7 days. Configurable via env ACTIVITY_LOG_RETENTION_DAYS.
// We keep two layers of cleanup so the table can never grow unbounded:
//   (a) opportunistic purge every N inserts (amortized cost on hot path)
//   (b) explicit periodic job in batches (covers idle servers and large purges)
const ACTIVITY_LOG_RETENTION_DAYS = Math.max(1, parseInt(process.env.ACTIVITY_LOG_RETENTION_DAYS || '7', 10) || 7);
const ACTIVITY_LOG_RETENTION_MS = ACTIVITY_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const ACTIVITY_LOG_PURGE_BATCH = 5000;
const ACTIVITY_LOG_AMORTIZED_EVERY = 200;

let _logCleanupCounter = 0;
let _lastRetentionRun = null;
let _lastRetentionDeleted = 0;

// Backwards compatible signature: (username, action, cellId, objectId, details, role).
// The new optional 7th arg `ctx` accepts either an Express `req` (we'll
// extract device info from it) or an object like `{ device_type, os, browser,
// user_agent, ip }`. We keep the legacy positional form so the dozens of
// existing call sites don't have to change.
function logActivity(username, action, cellId, objectId, details, role, ctx) {
  try {
    const dets = (details && typeof details === 'object') ? JSON.stringify(details) : (details || null);
    const userRole = role || (username ? (getUserRole(username) || null) : null);
    let device = null;
    if (ctx) {
      // Heuristic: if it walks like a req object, extract from it.
      if (ctx.headers || ctx.connection || ctx.ip) {
        device = _deviceContextFromReq(ctx);
      } else {
        device = ctx;
      }
    }
    const dev = device || {};
    runSQL(
      'INSERT INTO activity_logs (timestamp, username, action, cell_id, object_id, details, role, device_type, os, browser, user_agent, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [new Date().toISOString(), username || null, action, cellId || null, objectId || null, dets, userRole,
        dev.device_type || null, dev.os || null, dev.browser || null,
        dev.user_agent ? String(dev.user_agent).slice(0, 500) : null, dev.ip || null]
    );
    if (++_logCleanupCounter >= ACTIVITY_LOG_AMORTIZED_EVERY) {
      _logCleanupCounter = 0;
      // Single small batch on the hot path; the periodic job catches the rest.
      _purgeOldLogsBatch(ACTIVITY_LOG_PURGE_BATCH);
    }
  } catch (e) { /* ignore logging errors */ }
}

/**
 * Internal: delete up to `batchSize` activity_logs rows whose timestamp is older
 * than the retention cutoff. Two-step (SELECT ids → DELETE WHERE id IN (...))
 * because sql.js does not honor `DELETE ... WHERE id IN (SELECT ... LIMIT ?)`.
 * Returns the number of rows actually deleted in this batch.
 */
function _purgeOldLogsBatch(batchSize) {
  const cutoff = new Date(Date.now() - ACTIVITY_LOG_RETENTION_MS).toISOString();
  const rows = queryAll('SELECT id FROM activity_logs WHERE timestamp < ? LIMIT ?', [cutoff, batchSize]);
  if (rows.length === 0) return 0;
  const placeholders = rows.map(() => '?').join(',');
  runSQL(`DELETE FROM activity_logs WHERE id IN (${placeholders})`, rows.map(r => r.id));
  return rows.length;
}

/**
 * Phase 8 — periodic activity_logs retention job.
 * Idempotent and safe to interrupt: deletes in batches of ACTIVITY_LOG_PURGE_BATCH
 * until everything older than the cutoff is gone, then persists once.
 * Returns { deleted, before, after, cutoff }.
 */
function purgeOldActivityLogs() {
  const startedAt = Date.now();
  const cutoff = new Date(Date.now() - ACTIVITY_LOG_RETENTION_MS).toISOString();
  let totalDeleted = 0;
  let beforeCount = null;
  try {
    const beforeRow = queryOne('SELECT COUNT(*) AS cnt FROM activity_logs');
    beforeCount = beforeRow ? beforeRow.cnt : null;
    while (true) {
      const deletedThisBatch = _purgeOldLogsBatch(ACTIVITY_LOG_PURGE_BATCH);
      if (deletedThisBatch === 0) break;
      totalDeleted += deletedThisBatch;
      // Safety: avoid unbounded loop if something goes wrong
      if (Date.now() - startedAt > 60_000) {
        console.warn('[activity_logs] purge job exceeded 60s, stopping early');
        break;
      }
    }
    let afterCount = beforeCount;
    if (totalDeleted > 0) {
      try { persist(); } catch (_) { /* swallow */ }
      const afterRow = queryOne('SELECT COUNT(*) AS cnt FROM activity_logs');
      afterCount = afterRow ? afterRow.cnt : null;
      console.log(`[activity_logs] retention purge: removed ${totalDeleted} rows (${beforeCount} → ${afterCount}); retention=${ACTIVITY_LOG_RETENTION_DAYS}d`);
    }
    _lastRetentionRun = new Date().toISOString();
    _lastRetentionDeleted = totalDeleted;
    return { deleted: totalDeleted, before: beforeCount, after: afterCount, cutoff };
  } catch (e) {
    console.warn('[activity_logs] retention purge failed:', e && e.message);
    return { deleted: totalDeleted, before: beforeCount, after: null, cutoff, error: e && e.message };
  }
}

// Run once shortly after boot (covers servers that were idle while old logs piled up),
// then every 6h. setInterval drift here is fine — we use absolute cutoff timestamps.
setTimeout(purgeOldActivityLogs, 60 * 1000);
setInterval(purgeOldActivityLogs, 6 * 60 * 60 * 1000);

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Persistence helpers. The in-memory `sessions` Map stays the hot path; the SQLite table is
// only the durable mirror so tokens survive a redeploy/restart. All writes are best-effort —
// if the DB write throws we still keep the in-memory entry so the live request succeeds.
function _persistSession(token, username, createdAt, expiresAt) {
  try {
    runSQL(
      'INSERT OR REPLACE INTO sessions (token, username, created_at, expires_at) VALUES (?, ?, ?, ?)',
      [token, username, createdAt, expiresAt]
    );
  } catch (e) { /* best effort */ }
}
function deleteSession(token) {
  sessions.delete(token);
  try { runSQL('DELETE FROM sessions WHERE token = ?', [token]); } catch (e) { /* best effort */ }
}
function deleteSessionsForUser(username) {
  for (const [token, session] of sessions.entries()) {
    const u = typeof session === 'string' ? session : session && session.username;
    if (u === username) sessions.delete(token);
  }
  try { runSQL('DELETE FROM sessions WHERE username = ?', [username]); } catch (e) { /* best effort */ }
}

// Rehydrate the in-memory map from disk on boot. Called from start() after initDB().
function _hydrateSessionsFromDisk() {
  try {
    const now = Date.now();
    runSQL('DELETE FROM sessions WHERE expires_at < ?', [now]);
    const rows = queryAll('SELECT token, username, created_at, expires_at FROM sessions');
    for (const r of rows) {
      sessions.set(r.token, { username: r.username, createdAt: r.created_at, expiresAt: r.expires_at });
    }
    if (rows.length > 0) console.log(`  Restored ${rows.length} active session(s) from disk`);
  } catch (e) { console.error('Session hydration failed:', e.message); }
}

function createSession(username) {
  const token = uuidv4();
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  sessions.set(token, { username, createdAt: now, expiresAt });
  _persistSession(token, username, now, expiresAt);
  return token;
}

setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (typeof session !== 'string' && session.expiresAt && now > session.expiresAt) {
      sessions.delete(token);
    }
  }
  try { runSQL('DELETE FROM sessions WHERE expires_at < ?', [now]); } catch (e) { /* best effort */ }
}, 60 * 60 * 1000);

function getUsernameFromToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  const session = sessions.get(token);
  if (!session) return null;
  if (typeof session === 'string') return session;
  if (session.expiresAt && Date.now() > session.expiresAt) {
    deleteSession(token);
    return null;
  }
  return session.username;
}

function isSessionExpired(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return false;
  const token = header.slice(7);
  const session = sessions.get(token);
  if (!session) return false;
  if (typeof session === 'string') return false;
  return session.expiresAt && Date.now() > session.expiresAt;
}

function maskEmail(email) {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!domain) return email;
  return local.charAt(0) + '***@' + domain;
}

/**
 * Full account removal (polygons → deleted user, sessions cleared). Used by superadmin delete and purge job.
 * @param {object} user - row from users
 * @param {string|null} logActorUsername - superadmin who triggered delete, or null for system purge
 */
function permanentlyDeleteUserAccount(user, logActorUsername, req) {
  if (!user || user.username === 'deleted') return;

  const deletedExists = queryOne("SELECT id FROM users WHERE username = 'deleted'");
  if (!deletedExists) {
    const hash = hashPassword('__system_deleted__');
    const now = new Date().toISOString();
    runSQL("INSERT INTO users (username, password_hash, created_at, is_active) VALUES ('deleted', ?, ?, 0)", [hash, now]);
  }

  runSQL("UPDATE polygons SET created_by = 'deleted' WHERE created_by = ?", [user.username]);
  runSQL("UPDATE grid_cells SET worked_by = REPLACE(worked_by, ?, 'deleted') WHERE worked_by LIKE ?",
    [user.username, `%${user.username}%`]);
  runSQL("UPDATE grid_cells SET finished_by = 'deleted' WHERE finished_by = ?", [user.username]);
  const lockedByDeleted = queryAll('SELECT id, geometry FROM grid_cells WHERE locked_by = ?', [user.username]);
  for (const cell of lockedByDeleted) {
    const newStatus = determineCellStatusOnUnlock(cell.id, cell.geometry);
    runSQL('UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ? WHERE id = ?', [newStatus, cell.id]);
  }

  deleteSessionsForUser(user.username);

  runSQL('UPDATE users SET email = NULL, google_id = NULL, verification_token = NULL, verification_expires = NULL WHERE id = ?', [user.id]);
  runSQL('DELETE FROM users WHERE id = ?', [user.id]);

  if (logActorUsername) {
    logActivity(logActorUsername, 'user_delete', null, null, { deleted_user: user.username, deleted_role: user.role }, null, req);
  } else {
    logActivity(null, 'user_purge_unverified', null, null, { username: user.username, id: user.id });
  }
  persist();
}

function purgeExpiredUnverifiedUsers() {
  const cutoffIso = new Date(Date.now() - UNVERIFIED_ACCOUNT_MAX_AGE_MS).toISOString();
  const candidates = queryAll(
    `SELECT * FROM users WHERE username != 'deleted'
     AND (email_verified IS NULL OR email_verified = 0)
     AND (auth_provider IS NULL OR auth_provider = 'local')
     AND created_at IS NOT NULL AND created_at < ?
     AND COALESCE(role, 'contributor') NOT IN ('superadmin', 'admin', 'team', 'tester')`,
    [cutoffIso]
  );
  if (candidates.length === 0) return;
  for (const user of candidates) {
    permanentlyDeleteUserAccount(user, null);
  }
  try {
    io.emit('users:updated', getUniqueUsers());
  } catch (e) { /* ignore */ }
  console.log(`[purge] Removed ${candidates.length} unverified account(s) older than 7 days`);
}

function requireAuth(req, res, next) {
  if (isSessionExpired(req)) return res.status(401).json({ error: 'Sessão expirada. Faça login novamente.', code: 'SESSION_EXPIRED' });
  const username = getUsernameFromToken(req);
  if (!username) return res.status(401).json({ error: 'Login necessário' });
  req.username = username;
  next();
}

function requireVerified(req, res, next) {
  const user = queryOne('SELECT email_verified, auth_provider, role FROM users WHERE username = ?', [req.username]);
  if (!user) return res.status(401).json({ error: 'Usuário não encontrado' });
  if (user.auth_provider === 'google') return next();
  if (user.role === 'tester') return next();
  if (!user.email_verified) return res.status(403).json({ error: 'Verifique seu e-mail antes de usar a plataforma', code: 'EMAIL_NOT_VERIFIED' });
  next();
}

function determineCellStatusOnUnlock(cellId, cellGeometry) {
  const masks = queryAll('SELECT id FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL LIMIT 1', [cellId]);
  if (masks.length > 0) return 'mapping';
  try {
    const cellGeom = typeof cellGeometry === 'string' ? JSON.parse(cellGeometry) : cellGeometry;
    const allPts = queryAll('SELECT geometry FROM occurrence_points');
    const hasPoints = allPts.some(p => {
      const g = JSON.parse(p.geometry);
      return isLngLatInsideCellGeometry(cellGeom, g.coordinates[0], g.coordinates[1]);
    });
    return hasPoints ? 'not_yet_finished' : 'no_points';
  } catch (e) {
    return 'not_yet_finished';
  }
}

function releaseExpiredLocks() {
  const cutoff = new Date(Date.now() - LOCK_TIMEOUT_MS).toISOString();
  const now = new Date().toISOString();
  const expired = queryAll('SELECT id, locked_by, locked_at, geometry, grid_id, fid FROM grid_cells WHERE locked_at IS NOT NULL AND locked_at < ?', [cutoff]);
  if (expired.length === 0) return;
  for (const cell of expired) {
    const newStatus = determineCellStatusOnUnlock(cell.id, cell.geometry);
    const cellName = cell.grid_id || String(cell.fid);
    runSQL('UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ?, updated_at = ? WHERE id = ?',
      [newStatus, now, cell.id]);
    io.emit('cell:unlocked', {
      cellId: cell.id,
      previousUser: cell.locked_by,
      cellName,
      expired: true,
      lockedAt: cell.locked_at,
      timeoutMs: LOCK_TIMEOUT_MS
    });
    io.emit('cell:statusChanged', { cellId: cell.id, status: newStatus, username: cell.locked_by });
    try {
      logActivity(cell.locked_by || null, 'cell_lock_expired', cell.id, null, {
        newStatus,
        lockedAt: cell.locked_at,
        timeoutMinutes: Math.round(LOCK_TIMEOUT_MS / 60000)
      }, null, null);
    } catch (e) {
      console.warn('[locks] logActivity(cell_lock_expired) failed:', e && e.message);
    }
  }
  try { persist(); } catch (_) { /* swallow — best-effort flush */ }
}

setInterval(releaseExpiredLocks, 30000);

// Ray casting on lng/lat plane; odd intersection count ⇒ inside (not true geodesic).
function pointInPolygon(point, ring) {
  const [px, py] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  let t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t));
  return Math.sqrt((px - (x1 + t * dx)) ** 2 + (py - (y1 + t * dy)) ** 2);
}

function pointNearPolygonEdge(point, ring, toleranceDeg) {
  const [px, py] = point;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    if (distToSegment(px, py, ring[j][0], ring[j][1], ring[i][0], ring[i][1]) <= toleranceDeg) return true;
  }
  return false;
}

// Spherical excess on R=6371km → geodesic ring area in m² (Shoelace on the sphere).
function ringAreaM2(ring) {
  const toRad = Math.PI / 180;
  const R = 6371000;
  let area = 0;
  for (let i = 0, len = ring.length; i < len; i++) {
    const [lng1, lat1] = ring[i];
    const [lng2, lat2] = ring[(i + 1) % len];
    area += (lng2 - lng1) * toRad * (2 + Math.sin(lat1 * toRad) + Math.sin(lat2 * toRad));
  }
  return Math.abs(area * R * R / 2);
}

function polygonAreaHa(geometry) {
  if (!geometry || !geometry.coordinates) return 0;
  const coords = geometry.coordinates;
  let area = ringAreaM2(coords[0]);
  for (let i = 1; i < coords.length; i++) {
    area -= ringAreaM2(coords[i]);
  }
  return Math.max(0, area) / 10000;
}

/** Per-cell polygon stats: count, summed area (ha), comma-separated distinct authors (excludes deleted). */
function getCellMaskSummary(gridCellId) {
  const polys = queryAll(
    'SELECT geometry, area_ha, created_by FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL',
    [Number(gridCellId)]
  );
  const authors = new Set();
  let cellAreaHa = 0;
  for (const p of polys) {
    let ha = p.area_ha != null ? Number(p.area_ha) : 0;
    if (!ha || ha <= 0) {
      try {
        ha = polygonAreaHa(JSON.parse(p.geometry));
      } catch (e) {
        ha = 0;
      }
    }
    cellAreaHa += ha;
    if (p.created_by && p.created_by !== 'deleted') authors.add(p.created_by);
  }
  cellAreaHa = Math.round(cellAreaHa * 10) / 10;
  const mappedBy = authors.size ? [...authors].sort().join(',') : null;
  return { mask_count: polys.length, mask_area_ha: cellAreaHa, mapped_by: mappedBy };
}

// If multiple cells contain the point, pick the one with smallest bbox (inner over outer overlap).
function findGridForPoint(lng, lat) {
  const cells = queryAll(
    `SELECT id, geometry, grid_status, min_lng, min_lat, max_lng, max_lat
       FROM grid_cells
      WHERE min_lng IS NULL
         OR (min_lng <= ? AND max_lng >= ? AND min_lat <= ? AND max_lat >= ?)`,
    [lng, lng, lat, lat]
  );
  let bestCell = null;
  let bestArea = Infinity;
  for (const cell of cells) {
    const geom = JSON.parse(cell.geometry);
    if (isLngLatInsideCellGeometry(geom, lng, lat)) {
      let area;
      if (cell.min_lng != null && cell.max_lng != null && cell.min_lat != null && cell.max_lat != null) {
        area = (cell.max_lng - cell.min_lng) * (cell.max_lat - cell.min_lat);
      } else {
        const rings = geom.type === 'MultiPolygon' ? geom.coordinates.map(p => p[0]) : [geom.coordinates[0]];
        const xs = rings.flatMap(r => r.map(c => c[0]));
        const ys = rings.flatMap(r => r.map(c => c[1]));
        area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
      }
      if (area < bestArea) {
        bestArea = area;
        bestCell = cell;
      }
    }
  }
  return bestCell;
}

function isLngLatInsideCellGeometry(geom, lng, lat) {
  if (!geom || !geom.coordinates) return false;
  const polys = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
  for (const poly of polys) {
    if (!poly || !poly[0]) continue;
    if (pointInPolygon([lng, lat], poly[0])) {
      let inHole = false;
      for (let h = 1; h < poly.length; h++) {
        if (pointInPolygon([lng, lat], poly[h])) { inHole = true; break; }
      }
      if (!inHole) return true;
    }
  }
  return false;
}

// Block "finished" unless every status=0 point in the cell lies in a mask exterior or within ~5.5m of the outer ring.
function validateFinished(cellId) {
  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [cellId]);
  if (!cell) return { valid: false, error: 'Célula não encontrada' };

  const cellGeom = JSON.parse(cell.geometry);

  const allPoints = queryAll('SELECT * FROM occurrence_points');
  const validPointsInCell = allPoints.filter(p => {
    if (p.status !== 0) return false;
    const geom = JSON.parse(p.geometry);
    const [lng, lat] = geom.coordinates;
    if (cell.min_lng != null && (lng < cell.min_lng || lng > cell.max_lng || lat < cell.min_lat || lat > cell.max_lat)) {
      return false;
    }
    return isLngLatInsideCellGeometry(cellGeom, lng, lat);
  });

  if (validPointsInCell.length === 0) return { valid: true };

  const polys = queryAll('SELECT * FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL', [cellId]);

  const TOLERANCE_DEG = 0.00005; // ~5.5 meters at equator

  function isPointCoveredByPoly(lng, lat, polyGeom) {
    const coords = polyGeom.coordinates;
    if (pointInPolygon([lng, lat], coords[0])) {
      for (let i = 1; i < coords.length; i++) {
        if (pointInPolygon([lng, lat], coords[i])) return false;
      }
      return true;
    }
    if (pointNearPolygonEdge([lng, lat], coords[0], TOLERANCE_DEG)) return true;
    return false;
  }

  const uncovered = [];
  for (const pt of validPointsInCell) {
    const geom = JSON.parse(pt.geometry);
    const [lng, lat] = geom.coordinates;
    const covered = polys.some(p => isPointCoveredByPoly(lng, lat, JSON.parse(p.geometry)));
    if (!covered) uncovered.push({ id: pt.id, lng: lng.toFixed(6), lat: lat.toFixed(6), status: pt.status });
  }

  if (uncovered.length > 0) {
    const details = uncovered.slice(0, 5).map(u => `#${u.id} (${u.lat}, ${u.lng})`).join(', ');
    return {
      valid: false,
      error: `Não é possível marcar como finalizado: ${uncovered.length} ponto(s) válido(s) (status=0) sem máscara. IDs: ${details}${uncovered.length > 5 ? '...' : ''}`,
      uncoveredPointIds: uncovered.map(u => u.id)
    };
  }
  return { valid: true };
}

// ── Device detection helpers ──
//
// We don't pull in an external UA parser to keep cold-start light; the regex
// below covers > 99% of browsers we see in production. `parseUserAgent` is
// the canonical entry point and returns { device_type, os, browser } so the
// activity log row carries enough context to debug issues without asking the
// user "what device are you on?".

function isMobileUA(req) {
  const ua = (req.headers['user-agent'] || '').toLowerCase();
  return /mobile|android|iphone|ipad|ipod|webos|blackberry|opera mini|iemobile/.test(ua);
}

function parseUserAgent(uaRaw) {
  const ua = String(uaRaw || '');
  if (!ua) return { device_type: null, os: null, browser: null };
  const lc = ua.toLowerCase();
  // Tablet detection comes first: iPad and many Android tablets identify as
  // "Mobile" too, so the order matters.
  let device_type = 'desktop';
  if (/ipad|tablet|playbook|silk|kindle/.test(lc)) device_type = 'tablet';
  else if (/android(?!.*mobi)/.test(lc)) device_type = 'tablet';
  else if (/mobile|android|iphone|ipod|webos|blackberry|opera mini|iemobile/.test(lc)) device_type = 'mobile';
  let os = null;
  if (/windows nt 11/.test(lc)) os = 'Windows 11';
  else if (/windows nt 10/.test(lc)) os = 'Windows 10';
  else if (/windows nt/.test(lc)) os = 'Windows';
  else if (/iphone|ipad|ipod/.test(lc)) {
    const m = ua.match(/OS (\d+)[._](\d+)/);
    os = m ? `iOS ${m[1]}.${m[2]}` : 'iOS';
  } else if (/android/.test(lc)) {
    const m = ua.match(/Android (\d+(?:\.\d+)?)/);
    os = m ? `Android ${m[1]}` : 'Android';
  } else if (/mac os x/.test(lc)) {
    const m = ua.match(/Mac OS X (\d+[._]\d+)/);
    os = m ? `macOS ${m[1].replace('_', '.')}` : 'macOS';
  } else if (/cros/.test(lc)) os = 'ChromeOS';
  else if (/linux/.test(lc)) os = 'Linux';
  let browser = null;
  // Order matters: Edge/Opera/Chromium-based browsers also include "Chrome".
  let m;
  if ((m = ua.match(/Edg\/(\d+)/))) browser = `Edge ${m[1]}`;
  else if ((m = ua.match(/OPR\/(\d+)/))) browser = `Opera ${m[1]}`;
  else if ((m = ua.match(/Firefox\/(\d+)/))) browser = `Firefox ${m[1]}`;
  else if ((m = ua.match(/Chrome\/(\d+)/))) browser = `Chrome ${m[1]}`;
  else if (/Safari/.test(ua) && (m = ua.match(/Version\/(\d+)/))) browser = `Safari ${m[1]}`;
  else if (/Safari/.test(ua)) browser = 'Safari';
  return { device_type, os, browser };
}

// Extract the client IP and zero its last octet (IPv4) or last hextet (IPv6)
// so we can keep coarse "where" data without retaining a fully identifying
// address.
function _coarseIp(req) {
  if (!req) return null;
  const xfwd = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  let ip = null;
  if (typeof xfwd === 'string' && xfwd.length > 0) {
    ip = xfwd.split(',')[0].trim();
  } else if (req.ip) {
    ip = req.ip;
  } else if (req.connection && req.connection.remoteAddress) {
    ip = req.connection.remoteAddress;
  }
  if (!ip) return null;
  ip = ip.replace(/^::ffff:/, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip.replace(/\.\d+$/, '.0');
  if (ip.includes(':')) {
    const parts = ip.split(':');
    if (parts.length >= 2) parts[parts.length - 1] = '0';
    return parts.join(':');
  }
  return ip;
}

function _deviceContextFromReq(req) {
  if (!req || !req.headers) return null;
  const uaRaw = String(req.headers['user-agent'] || '').slice(0, 500);
  if (!uaRaw) return null;
  const parsed = parseUserAgent(uaRaw);
  return {
    device_type: parsed.device_type,
    os: parsed.os,
    browser: parsed.browser,
    user_agent: uaRaw,
    ip: _coarseIp(req)
  };
}

function bumpStat(key) {
  const exists = queryOne('SELECT value FROM site_stats WHERE key = ?', [key]);
  if (exists) {
    runSQL('UPDATE site_stats SET value = value + 1 WHERE key = ?', [key]);
  } else {
    runSQL('INSERT INTO site_stats (key, value) VALUES (?, 1)', [key]);
  }
}

// ── View counter ──

app.post('/api/stats/view', (req, res) => {
  const username = getUsernameFromToken(req);
  if (username && isSuperAdmin(username)) return res.json({ success: true });
  runSQL("UPDATE site_stats SET value = value + 1 WHERE key = 'view_count'");
  bumpStat(isMobileUA(req) ? 'view_count_mobile' : 'view_count_desktop');
  res.json({ success: true });
});

app.get('/api/stats/views', (req, res) => {
  const username = getUsernameFromToken(req);
  if (!username || !isTeamOrAbove(username)) {
    return res.status(403).json({ error: 'Acesso restrito à equipe' });
  }
  const row = queryOne("SELECT value FROM site_stats WHERE key = 'view_count'");
  res.json({ views: row ? row.value : 0 });
});

app.get('/api/stats/platform', (req, res) => {
  const username = getUsernameFromToken(req);
  if (!username || !isAdmin(username)) {
    return res.status(403).json({ error: 'Admin only' });
  }
  function stat(key) {
    const r = queryOne('SELECT value FROM site_stats WHERE key = ?', [key]);
    return r ? r.value : 0;
  }
  const saUsers = getSuperAdminUsernames();
  const placeholders = saUsers.map(() => '?').join(',');
  const totalMasks = saUsers.length > 0
    ? queryOne(`SELECT COUNT(*) as cnt FROM polygons WHERE deleted_at IS NULL AND created_by NOT IN (${placeholders})`, saUsers)
    : queryOne('SELECT COUNT(*) as cnt FROM polygons WHERE deleted_at IS NULL');
  res.json({
    views:          { total: stat('view_count'), desktop: stat('view_count_desktop'), mobile: stat('view_count_mobile') },
    logins:         { desktop: stat('login_count_desktop'), mobile: stat('login_count_mobile') },
    masks_created:  { total: totalMasks ? totalMasks.cnt : 0, desktop: stat('mask_count_desktop'), mobile: stat('mask_count_mobile') }
  });
});

// ── Auth ──

// [REMOVED] Passcode system replaced by Google OAuth + email/password registration

app.post('/api/auth/check-email', checkEmailLimiter, (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.json({ exists: false });
  const user = queryOne("SELECT email_verified, auth_provider FROM users WHERE LOWER(email) = ? AND is_active = 1", [email.trim().toLowerCase()]);
  if (!user) return res.json({ exists: false });
  const verified = !!(user.email_verified || user.auth_provider === 'google');
  res.json({ exists: true, verified });
});

app.post('/api/auth/resend-verification-by-email', registerLimiter, async (req, res) => {
  const raw = (req.body.email || req.body.identifier || '').trim();
  if (!raw) return res.status(400).json({ error: 'Informe o e-mail ou nome de usuário' });
  const user = raw.includes('@')
    ? queryOne('SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1', [raw.toLowerCase()])
    : queryOne('SELECT * FROM users WHERE username = ? AND is_active = 1', [raw]);
  if (!user) return res.status(404).json({ error: 'Nenhuma conta encontrada' });
  if (user.email_verified) return res.json({ success: true, already_verified: true });
  if (!resend) return res.status(500).json({ error: 'Serviço de e-mail não configurado' });

  const verifyToken = uuidv4();
  const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  runSQL('UPDATE users SET verification_token = ?, verification_expires = ? WHERE id = ?', [verifyToken, verifyExpires, user.id]);

  const baseUrl = getBaseUrl(req);
  const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${verifyToken}`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: user.email,
      subject: 'Verifique seu e-mail (leucaena.earth)',
      html: `<p>Olá <strong>${escapeHtml(user.username)}</strong>,</p>
             <p>Clique no link abaixo para verificar seu e-mail:</p>
             <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 24px;background:#22c55e;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Verificar e-mail</a></p>
             <p style="font-size:13px;color:#64748b;">Se não encontrar na caixa de entrada, verifique também a pasta de <strong>spam</strong> ou lixo eletrônico.</p>
             <p>leucaena.earth</p>`
    });
    logActivity(user.username, 'auth_resend_verification_unauthed', null, null, null, null, req);
    res.json({ success: true });
  } catch (e) {
    console.error('Resend error:', e.message);
    logActivity(user.username, 'auth_resend_verification_unauthed_error', null, null, { error: e.message || String(e) }, null, req);
    res.status(500).json({ error: 'Falha ao enviar e-mail' });
  }
});

app.post('/api/auth/register', registerLimiter, async (req, res) => {
  let { username, password, email, full_name, referral_source, referral_detail, terms_accepted_at } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'E-mail válido é obrigatório' });
  if (!password) return res.status(400).json({ error: 'Senha obrigatória' });
  if (password.length < 3) return res.status(400).json({ error: 'A senha deve ter pelo menos 3 caracteres' });
  const cleanFullName = (full_name && typeof full_name === 'string') ? full_name.trim().substring(0, 100) : '';
  if (!cleanFullName) return res.status(400).json({ error: 'Nome completo é obrigatório' });
  // Phase 4: require terms acceptance. Use server time — more trustworthy than client clock.
  if (!terms_accepted_at) return res.status(400).json({ error: 'É necessário aceitar os Termos de Uso para criar uma conta.' });
  const cleanTermsAt = new Date().toISOString();

  const existingEmail = queryOne('SELECT id FROM users WHERE LOWER(email) = ?', [email.toLowerCase()]);
  if (existingEmail) return res.status(409).json({ error: 'Este e-mail já está em uso por outra conta' });

  if (!username) {
    let baseUsername = email.split('@')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]/g, '').substring(0, 25);
    if (baseUsername.length < 2 || !/[a-z]/.test(baseUsername)) baseUsername = 'user' + baseUsername;
    let finalUsername = baseUsername;
    let counter = 1;
    while (queryOne('SELECT id FROM users WHERE username = ?', [finalUsername])) {
      finalUsername = baseUsername + counter;
      counter++;
    }
    username = finalUsername;
  } else {
    if (username.length < 2 || username.length > 30) return res.status(400).json({ error: 'O usuário deve ter entre 2 e 30 caracteres' });
    if (!/^[a-z0-9.]+$/.test(username)) return res.status(400).json({ error: 'O usuário deve conter apenas letras minúsculas, números e ponto' });
    if (!/[a-z]/.test(username)) return res.status(400).json({ error: 'O usuário deve conter pelo menos uma letra' });
    const existingUsername = queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUsername) return res.status(409).json({ error: 'Nome de usuário já em uso' });
  }

  const hash = hashPassword(password);
  const now = new Date().toISOString();
  const verifyToken = uuidv4();
  const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const cleanRefSource = (referral_source && typeof referral_source === 'string') ? referral_source.trim().substring(0, 50) : null;
  const cleanRefDetail = (referral_detail && typeof referral_detail === 'string') ? referral_detail.trim().substring(0, 200) : null;
  runSQL(
    `INSERT INTO users (username, password_hash, created_at, email, auth_provider, email_verified, verification_token, verification_expires, full_name, referral_source, referral_detail, terms_accepted_at)
     VALUES (?, ?, ?, ?, 'local', 0, ?, ?, ?, ?, ?, ?)`,
    [username, hash, now, email, verifyToken, verifyExpires, cleanFullName, cleanRefSource, cleanRefDetail, cleanTermsAt]
  );
  logActivity(username, 'register', null, null, { email, full_name: cleanFullName, referral_source: cleanRefSource, terms_accepted_at: cleanTermsAt }, null, req);
  persist();

  let emailSent = false;
  if (resend) {
    const displayName = cleanFullName ? cleanFullName.split(/\s+/)[0] : username;
    const baseUrl = getBaseUrl(req);
    const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${verifyToken}`;
    try {
      const result = await resend.emails.send({
        from: RESEND_FROM,
        to: email,
        subject: 'Verifique seu e-mail (leucaena.earth)',
        html: `<p>Olá <strong>${escapeHtml(displayName)}</strong>,</p>
               <p>Clique no link abaixo para verificar seu e-mail e ativar sua conta:</p>
               <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 24px;background:#22c55e;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Verificar e-mail</a></p>
               <p style="font-size:13px;color:#64748b;">Se não encontrar na caixa de entrada, verifique também a pasta de <strong>spam</strong> ou lixo eletrônico.</p>
               <p>Se você não criou essa conta, ignore este e-mail.</p>
               <p>leucaena.earth</p>`
      });
      emailSent = true;
      console.log('Verification email sent:', result?.data?.id || 'ok', 'to:', email);
    } catch (e) {
      console.error('Resend email error:', e.message, JSON.stringify(e));
    }
  } else {
    console.warn('Resend not configured; verification email not sent for', email);
  }

  res.json({ success: true, needs_verification: true, username, email_sent: emailSent });
});

app.post('/api/auth/login', loginLimiter, (req, res) => {
  const { identifier, username, email, password } = req.body;
  const idRaw = (identifier || email || username || '').trim();
  if (!idRaw || !password) return res.status(400).json({ error: 'Usuário/e-mail e senha obrigatórios' });

  const isEmail = idRaw.includes('@');
  const user = isEmail
    ? queryOne('SELECT * FROM users WHERE email = ?', [idRaw.toLowerCase()])
    : queryOne('SELECT * FROM users WHERE username = ?', [idRaw]);
  if (!user) {
    logActivity(null, 'login_failed', null, null, { reason: 'unknown_user', identifier: idRaw }, null, req);
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }

  if (!verifyPassword(password, user.password_hash)) {
    logActivity(user.username, 'login_failed', null, null, { reason: 'bad_password' }, null, req);
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }

  if (needsRehash(user.password_hash)) {
    const newHash = hashPassword(password);
    runSQL('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
    persist();
  }

  if (user.is_active === 0) {
    logActivity(user.username, 'login_blocked', null, null, { reason: 'deactivated' }, null, req);
    return res.status(403).json({ error: 'Conta desativada. Entre em contato com o administrador.', code: 'ACCOUNT_DEACTIVATED' });
  }

  const realUsername = user.username;
  const userRole = (user.role || 'contributor');
  if (user.auth_provider !== 'google' && userRole !== 'tester' && !user.email_verified) {
    logActivity(realUsername, 'login_blocked', null, null, { reason: 'email_not_verified' }, null, req);
    if (!user.email) {
      return res.status(403).json({ error: 'Seu cadastro não tem e-mail. Entre em contato com o administrador.', code: 'EMAIL_NOT_VERIFIED' });
    }
    const masked = maskEmail(user.email);
    return res.status(403).json({
      code: 'EMAIL_NOT_VERIFIED',
      masked_email: masked,
      error: 'Conta não verificada. Abra o link que enviamos por e-mail ou solicite um novo abaixo.'
    });
  }

  runSQL('UPDATE users SET login_count = COALESCE(login_count, 0) + 1, last_active = ? WHERE username = ?', [new Date().toISOString(), realUsername]);
  if (!isSuperAdmin(realUsername)) bumpStat(isMobileUA(req) ? 'login_count_mobile' : 'login_count_desktop');
  // Pass req so the login row carries device_type/os/browser/UA — answers the
  // user's "I want device per login" requirement without a separate sessions
  // table mutation.
  logActivity(realUsername, 'login', null, null, { method: isEmail ? 'email' : 'username' }, null, req);

  const token = createSession(realUsername);
  const role = getUserRole(realUsername);
  const showMigrationBanner = !user.google_id && user.auth_provider !== 'google';
  res.json({
    token, username: realUsername, role,
    tester_mode: user.tester_mode || 'contributor',
    auth_provider: user.auth_provider || 'local',
    email_verified: !!user.email_verified,
    has_google: !!user.google_id,
    show_migration_banner: showMigrationBanner
  });
});

app.get('/api/auth/me', (req, res) => {
  if (isSessionExpired(req)) return res.status(401).json({ error: 'Sessão expirada', code: 'SESSION_EXPIRED' });
  const username = getUsernameFromToken(req);
  if (!username) return res.status(401).json({ error: 'Não autenticado' });
  const user = queryOne('SELECT username, full_name, occupation, description, photo, linkedin, scholar, role, tester_mode, email, auth_provider, email_verified, google_id, login_count, terms_accepted_at FROM users WHERE username = ?', [username]);
  const showMigrationBanner = user && !user.google_id && (user.auth_provider || 'local') !== 'google';
  const maskRow = queryOne('SELECT COUNT(*) as cnt FROM polygons WHERE created_by = ? AND deleted_at IS NULL', [username]);
  res.json({
    username, role: user?.role || 'contributor', tester_mode: user?.tester_mode || 'contributor',
    full_name: user?.full_name || null, occupation: user?.occupation || null, description: user?.description || null, photo: user?.photo || null,
    linkedin: user?.linkedin || null, scholar: user?.scholar || null, email: user?.email || null,
    auth_provider: user?.auth_provider || 'local', email_verified: !!(user?.email_verified),
    has_google: !!(user?.google_id), show_migration_banner: showMigrationBanner,
    login_count: user?.login_count || 0, mask_count: maskRow ? maskRow.cnt : 0,
    terms_accepted_at: user?.terms_accepted_at || null,
    is_local: !process.env.DATA_PATH
  });
});

// Phase 4: idempotent terms acceptance (used by Google OAuth users on first login).
app.post('/api/auth/accept-terms', requireAuth, (req, res) => {
  const user = queryOne('SELECT id, terms_accepted_at FROM users WHERE username = ?', [req.username]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (user.terms_accepted_at) return res.json({ success: true, terms_accepted_at: user.terms_accepted_at, already: true });
  const now = new Date().toISOString();
  runSQL('UPDATE users SET terms_accepted_at = ? WHERE id = ?', [now, user.id]);
  logActivity(req.username, 'terms_accept', null, null, { provider: 'google' }, null, req);
  persist();
  res.json({ success: true, terms_accepted_at: now, already: false });
});

// ── Profile (for Quem Somos) ──

app.get('/api/profile', requireAuth, (req, res) => {
  const user = queryOne('SELECT username, full_name, occupation, description, photo, linkedin, scholar, email, auth_provider, email_verified, google_id, referral_source, referral_detail FROM users WHERE username = ?', [req.username]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  res.json({
    username: user.username, full_name: user.full_name || null, occupation: user.occupation || null, description: user.description || null,
    photo: user.photo || null, linkedin: user.linkedin || null, scholar: user.scholar || null, email: user.email || null,
    auth_provider: user.auth_provider || 'local', email_verified: !!(user.email_verified), has_google: !!(user.google_id),
    referral_source: user.referral_source || null, referral_detail: user.referral_detail || null
  });
});

app.put('/api/profile', requireAuth, (req, res) => {
  const { full_name, occupation, description, photo, linkedin, scholar, referral_source, referral_detail } = req.body || {};
  const occStr = typeof occupation === 'string' ? occupation.trim().substring(0, 120) : '';
  if (typeof occupation === 'string' && occupation.trim().length > 120) {
    return res.status(400).json({ error: 'Ocupação deve ter no máximo 120 caracteres' });
  }
  if (description != null && typeof description === 'string' && description.length > 400) {
    return res.status(400).json({ error: 'Descrição deve ter no máximo 400 caracteres' });
  }
  if (photo != null && typeof photo === 'string' && photo.length > 500000) {
    return res.status(400).json({ error: 'Foto muito grande' });
  }
  if (photo != null && typeof photo === 'string' && photo.length > 0 && !photo.startsWith('data:image/') && !photo.startsWith('https://')) {
    return res.status(400).json({ error: 'URL de foto inválida' });
  }
  const cleanRefSrc = (referral_source && typeof referral_source === 'string') ? referral_source.trim().substring(0, 50) : null;
  const cleanRefDet = (referral_detail && typeof referral_detail === 'string') ? referral_detail.trim().substring(0, 200) : null;
  // Capture which fields actually changed so the activity_log row is useful
  // for "who changed what when" audits without leaking the new content.
  const before = queryOne('SELECT full_name, occupation, description, linkedin, scholar, referral_source, referral_detail, photo FROM users WHERE username = ?', [req.username]) || {};
  runSQL(
    'UPDATE users SET full_name = ?, occupation = ?, description = ?, photo = ?, linkedin = ?, scholar = ?, referral_source = ?, referral_detail = ? WHERE username = ?',
    [full_name || null, occStr || null, description != null ? description : null, photo != null ? photo : null, linkedin || null, scholar || null, cleanRefSrc, cleanRefDet, req.username]
  );
  const changed = [];
  if ((before.full_name || null) !== (full_name || null)) changed.push('full_name');
  if ((before.occupation || null) !== (occStr || null)) changed.push('occupation');
  if ((before.description || null) !== (description || null)) changed.push('description');
  if ((before.linkedin || null) !== (linkedin || null)) changed.push('linkedin');
  if ((before.scholar || null) !== (scholar || null)) changed.push('scholar');
  if ((before.referral_source || null) !== (cleanRefSrc || null)) changed.push('referral_source');
  if ((before.referral_detail || null) !== (cleanRefDet || null)) changed.push('referral_detail');
  if ((before.photo || null) !== (photo || null)) changed.push('photo');
  logActivity(req.username, 'profile_save', null, null, { changed }, null, req);
  persist();
  res.json({ success: true });
});

app.put('/api/profile/password', requireAuth, (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 3) return res.status(400).json({ error: 'A senha deve ter pelo menos 3 caracteres' });
  const hash = hashPassword(password);
  runSQL('UPDATE users SET password_hash = ? WHERE username = ?', [hash, req.username]);
  logActivity(req.username, 'password_change_self', null, null, null, null, req);
  persist();
  res.json({ success: true });
});

app.put('/api/admin/users/:id/profile', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { full_name, occupation, description, photo, linkedin, scholar, email, referral_source, referral_detail } = req.body || {};
  // Note: actor + target are recorded so audit trails make sense for super
  // admins editing other users' profiles. Logged after we resolve the user.
  if (occupation !== undefined && occupation !== null && typeof occupation === 'string' && occupation.length > 120) {
    return res.status(400).json({ error: 'Ocupação deve ter no máximo 120 caracteres' });
  }
  if (description != null && typeof description === 'string' && description.length > 400) {
    return res.status(400).json({ error: 'Descrição deve ter no máximo 400 caracteres' });
  }
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const occVal = occupation !== undefined
    ? (typeof occupation === 'string' ? (occupation.trim().substring(0, 120) || null) : null)
    : user.occupation;
  const refSrcVal = referral_source !== undefined ? (referral_source ? String(referral_source).trim().substring(0, 50) : null) : user.referral_source;
  const refDetVal = referral_detail !== undefined ? (referral_detail ? String(referral_detail).trim().substring(0, 200) : null) : user.referral_detail;
  runSQL(
    'UPDATE users SET full_name = ?, occupation = ?, description = ?, photo = ?, linkedin = ?, scholar = ?, email = ?, referral_source = ?, referral_detail = ? WHERE id = ?',
    [full_name !== undefined ? (full_name || null) : user.full_name, occVal, description !== undefined ? (description || null) : user.description, photo !== undefined ? (photo || null) : user.photo, linkedin !== undefined ? (linkedin || null) : user.linkedin, scholar !== undefined ? (scholar || null) : user.scholar, email !== undefined ? (email || null) : user.email, refSrcVal, refDetVal, Number(req.params.id)]
  );
  logActivity(req.username, 'admin_profile_save', null, null, { target_user: user.username }, null, req);
  persist();
  res.json({ success: true });
});

app.get('/api/landing-stats', (req, res) => {
  try {
    const saUsers = getSuperAdminUsernames();
    const ph = saUsers.map(() => '?').join(',');
    const cells = queryOne('SELECT COUNT(*) as cnt FROM grid_cells');
    const masks = saUsers.length > 0
      ? queryOne(`SELECT COUNT(*) as cnt FROM polygons WHERE deleted_at IS NULL AND created_by NOT IN (${ph})`, saUsers)
      : queryOne('SELECT COUNT(*) as cnt FROM polygons WHERE deleted_at IS NULL');
    const points = queryOne('SELECT COUNT(*) as cnt FROM occurrence_points');
    const collabs = saUsers.length > 0
      ? queryOne(`SELECT COUNT(DISTINCT username) as cnt FROM users WHERE is_active = 1 AND role != 'superadmin'`)
      : queryOne("SELECT COUNT(DISTINCT username) as cnt FROM users WHERE is_active = 1");
    const finished = queryOne("SELECT COUNT(*) as cnt FROM grid_cells WHERE grid_status = 'finished'");
    const mapping = queryOne("SELECT COUNT(*) as cnt FROM grid_cells WHERE grid_status IN ('mapping','in_use')");
    const tomap = queryOne("SELECT COUNT(*) as cnt FROM grid_cells WHERE grid_status = 'not_yet_finished'");
    res.json({
      cells: cells ? cells.cnt : 0,
      masks: masks ? masks.cnt : 0,
      points: points ? points.cnt : 0,
      collabs: collabs ? collabs.cnt : 0,
      grid_finished: finished ? finished.cnt : 0,
      grid_mapping: mapping ? mapping.cnt : 0,
      grid_tomap: tomap ? tomap.cnt : 0
    });
  } catch (e) { res.json({ cells: 0, masks: 0, points: 0, collabs: 0, grid_finished: 0, grid_mapping: 0, grid_tomap: 0 }); }
});

app.get('/api/quem-somos', (req, res) => {
  const polygonStats = queryAll(
    "SELECT created_by AS username, COUNT(*) AS cnt, COALESCE(SUM(area_ha), 0) AS total_area FROM polygons WHERE deleted_at IS NULL AND created_by IS NOT NULL AND created_by != 'deleted' GROUP BY created_by"
  );
  const countByUser = {};
  const areaByUser = {};
  polygonStats.forEach(r => { countByUser[r.username] = r.cnt; areaByUser[r.username] = r.total_area; });

  const allUsers = queryAll('SELECT username, full_name, occupation, description, photo, linkedin, scholar, role, is_founder FROM users WHERE is_active = 1');
  const teamOrder = ['mpf', 'msb'];

  const equipe = allUsers
    .filter(u => (u.role === 'superadmin' || u.role === 'admin' || u.role === 'team'))
    .map(u => ({ username: u.username, full_name: u.full_name || u.username, occupation: u.occupation || null, description: u.description || '', photo: u.photo || null, linkedin: u.linkedin || null, scholar: u.scholar || null, role: u.role, is_founder: u.is_founder || 0, mask_count: countByUser[u.username] || 0 }))
    .sort((a, b) => {
      if (a.is_founder !== b.is_founder) return b.is_founder - a.is_founder;
      const order = { superadmin: 0, admin: 1, team: 2 };
      if ((order[a.role] ?? 9) !== (order[b.role] ?? 9)) return (order[a.role] ?? 9) - (order[b.role] ?? 9);
      const ai = teamOrder.indexOf(a.username), bi = teamOrder.indexOf(b.username);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

  const colaboradores = allUsers
    .filter(u => u.role === 'contributor' && (countByUser[u.username] || 0) >= 1)
    .map(u => ({ username: u.username, full_name: u.full_name || u.username, occupation: u.occupation || null, description: u.description || '', photo: u.photo || null, linkedin: u.linkedin || null, scholar: u.scholar || null, role: u.role, mask_count: countByUser[u.username] || 0, area_ha: Math.round((areaByUser[u.username] || 0) * 100) / 100 }))
    .sort((a, b) => b.mask_count - a.mask_count);

  res.json({ equipe, colaboradores });
});

app.get('/api/ranking', (req, res) => {
  const allContribs = queryAll(
    "SELECT u.username, u.full_name, COUNT(p.id) as mask_count, COALESCE(SUM(p.area_ha), 0) as area_ha " +
    "FROM users u LEFT JOIN polygons p ON p.created_by = u.username AND p.deleted_at IS NULL " +
    "WHERE u.role = 'contributor' AND u.is_active = 1 " +
    "GROUP BY u.username ORDER BY mask_count DESC, area_ha DESC"
  );
  const top3 = allContribs.slice(0, 3).map(u => ({
    name: u.full_name || u.username,
    mask_count: u.mask_count,
    area_ha: Math.round((u.area_ha || 0) * 100) / 100
  }));
  res.json({ top3, total_contributors: allContribs.filter(u => u.mask_count > 0).length });
});

app.get('/api/my-ranking', requireAuth, (req, res) => {
  const excludeUsers = ['deleted', 'teste'];
  const allContribs = queryAll(
    "SELECT u.username, u.full_name, COUNT(p.id) as mask_count, COALESCE(SUM(p.area_ha), 0) as area_ha " +
    "FROM users u LEFT JOIN polygons p ON p.created_by = u.username AND p.deleted_at IS NULL " +
    "WHERE u.role = 'contributor' AND u.username NOT IN ('" + excludeUsers.join("','") + "') " +
    "GROUP BY u.username ORDER BY mask_count DESC, area_ha DESC"
  );

  const top3 = allContribs.slice(0, 3).map(u => ({
    name: u.full_name || u.username,
    mask_count: u.mask_count,
    area_ha: Math.round((u.area_ha || 0) * 100) / 100
  }));

  let userPosition = 0;
  let userMaskCount = 0;
  let userAreaHa = 0;
  for (let i = 0; i < allContribs.length; i++) {
    if (allContribs[i].username === req.username) {
      userPosition = i + 1;
      userMaskCount = allContribs[i].mask_count;
      userAreaHa = Math.round((allContribs[i].area_ha || 0) * 100) / 100;
      break;
    }
  }

  res.json({
    top3,
    user_position: userPosition,
    user_mask_count: userMaskCount,
    user_area_ha: userAreaHa,
    total_contributors: allContribs.filter(u => u.mask_count > 0).length
  });
});

app.post('/api/auth/logout', (req, res) => {
  const header = req.headers.authorization;
  let logUser = null;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7);
    const sess = sessions.get(token);
    logUser = (typeof sess === 'string') ? sess : (sess && sess.username) || null;
    deleteSession(token);
  }
  if (logUser) logActivity(logUser, 'logout', null, null, null, null, req);
  res.json({ success: true });
});

// ── Google photo helper ──

async function fetchGooglePhotoAsDataUrl(pictureUrl) {
  if (!pictureUrl) return null;
  try {
    const sizedUrl = pictureUrl.replace(/=s\d+(-c)?/, '=s256-c');
    const finalUrl = sizedUrl.includes('=s') ? sizedUrl : sizedUrl + '=s256-c';
    const res = await fetch(finalUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 500000) return null;
    return `data:${contentType};base64,${buf.toString('base64')}`;
  } catch (e) {
    return null;
  }
}

// ── Google OAuth ──

const feiraGuestCodes = new Map();

function feiraOAuthState(req) {
  try {
    if (!req.query.state) return null;
    const parsed = JSON.parse(Buffer.from(String(req.query.state), 'base64url').toString('utf8'));
    if (parsed && parsed.return === '/feira') return parsed;
  } catch (_) { /* ignore malformed state */ }
  return null;
}

function finishFeiraGoogle(res, profile) {
  const { googleId, googleEmail, googleName } = profile;
  let user = queryOne('SELECT * FROM users WHERE google_id = ?', [googleId]);
  if (!user) {
    user = queryOne('SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1', [googleEmail]);
  }
  if (user && user.username === 'msb' && user.is_active !== 0) {
    if (!user.google_id) {
      runSQL(
        'UPDATE users SET google_id = ?, auth_provider = ?, email_verified = 1 WHERE id = ?',
        [googleId, 'google', user.id]
      );
    }
    runSQL(
      'UPDATE users SET login_count = COALESCE(login_count, 0) + 1, last_active = ? WHERE id = ?',
      [new Date().toISOString(), user.id]
    );
    persist();
    logActivity(user.username, 'login_google', null, null, { google_email: googleEmail, via: 'feira' }, null, null);
    const oneTimeCode = uuidv4();
    oauthCodes.set(oneTimeCode, { username: user.username, createdAt: Date.now() });
    setTimeout(() => oauthCodes.delete(oneTimeCode), 60 * 1000);
    return res.redirect(`/feira/?google_auth_code=${oneTimeCode}`);
  }
  const guestCode = uuidv4();
  feiraGuestCodes.set(guestCode, {
    name: googleName || googleEmail.split('@')[0],
    email: googleEmail,
    createdAt: Date.now(),
  });
  setTimeout(() => feiraGuestCodes.delete(guestCode), 60 * 1000);
  return res.redirect(`/feira/?feira_guest=${guestCode}`);
}

app.get('/auth/google', (req, res) => {
  if (!GOOGLE_CLIENT_ID) return res.status(500).send('Google OAuth not configured');
  const redirectUri = getBaseUrl(req) + '/auth/google/callback';
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account'
  });
  if (req.query.return === '/feira') {
    params.set('state', Buffer.from(JSON.stringify({ return: '/feira' }), 'utf8').toString('base64url'));
  }
  res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + params.toString());
});

app.get('/auth/google/callback', async (req, res) => {
  const feiraReturn = !!feiraOAuthState(req);
  const fail = (err) => res.redirect(`${feiraReturn ? '/feira/' : '/'}?auth_error=${err}`);
  const { code } = req.query;
  if (!code) return fail('no_code');

  try {
    const redirectUri = getBaseUrl(req) + '/auth/google/callback';
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) return fail('token_failed');

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileRes.json();
    if (!profile.id || !profile.email) return fail('profile_failed');

    const googleId = profile.id;
    const googleEmail = profile.email.toLowerCase();
    let googleName = (profile.name && String(profile.name).trim()) || '';
    if (!googleName && (profile.given_name || profile.family_name)) {
      googleName = [profile.given_name, profile.family_name]
        .filter(Boolean)
        .map(s => String(s).trim())
        .filter(Boolean)
        .join(' ')
        .trim();
    }
    if (googleName.length > 100) googleName = googleName.substring(0, 100);
    const googlePicture = profile.picture || null;

    if (feiraReturn) {
      return finishFeiraGoogle(res, { googleId, googleEmail, googleName });
    }

    let user = queryOne('SELECT * FROM users WHERE google_id = ?', [googleId]);

    if (!user) {
      user = queryOne('SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1', [googleEmail]);
      if (user) {
        runSQL('UPDATE users SET google_id = ?, auth_provider = ?, email_verified = 1 WHERE id = ?', [googleId, 'google', user.id]);
        logActivity(user.username, 'google_auto_link', null, null, { google_email: googleEmail }, null, req);
        user.google_id = googleId;
      }
    }

    if (!user) {
      let baseUsername = googleEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9.]/g, '').substring(0, 25);
      if (baseUsername.length < 2) baseUsername = 'user' + baseUsername;
      let finalUsername = baseUsername;
      let counter = 1;
      while (queryOne('SELECT id FROM users WHERE username = ?', [finalUsername])) {
        finalUsername = baseUsername + counter;
        counter++;
      }
      const now = new Date().toISOString();
      const randomHash = hashPassword(crypto.randomBytes(32).toString('hex'));
      runSQL(
        `INSERT INTO users (username, password_hash, created_at, email, google_id, auth_provider, email_verified, full_name)
         VALUES (?, ?, ?, ?, ?, 'google', 1, ?)`,
        [finalUsername, randomHash, now, googleEmail, googleId, googleName]
      );
      user = queryOne('SELECT * FROM users WHERE username = ?', [finalUsername]);
      logActivity(user.username, 'register_google', null, null, { google_email: googleEmail }, null, req);
      persist();
      sendWelcomeEmail(user).catch(e => console.error('Welcome email error:', e));
      sendWelcomeInboxMessage(user.username);
    }

    if (user.is_active === 0) {
      return res.redirect('/?auth_error=account_deactivated');
    }

    const hasLocalFullName = user.full_name && String(user.full_name).trim();
    if (googleName && !hasLocalFullName) {
      runSQL('UPDATE users SET full_name = ? WHERE id = ?', [googleName, user.id]);
      persist();
    }

    if (googlePicture && !user.photo) {
      const photoDataUrl = await fetchGooglePhotoAsDataUrl(googlePicture);
      if (photoDataUrl) {
        runSQL('UPDATE users SET photo = ? WHERE id = ?', [photoDataUrl, user.id]);
        persist();
      }
    }

    runSQL('UPDATE users SET login_count = COALESCE(login_count, 0) + 1, last_active = ? WHERE id = ?', [new Date().toISOString(), user.id]);
    if (!isSuperAdmin(user.username)) bumpStat(isMobileUA(req) ? 'login_count_mobile' : 'login_count_desktop');
    logActivity(user.username, 'login_google', null, null, { google_email: googleEmail }, null, req);

    const oneTimeCode = uuidv4();
    oauthCodes.set(oneTimeCode, { username: user.username, createdAt: Date.now() });
    setTimeout(() => oauthCodes.delete(oneTimeCode), 60 * 1000);

    res.redirect(`/?google_auth_code=${oneTimeCode}`);
  } catch (err) {
    console.error('Google OAuth error:', err);
    return fail('server_error');
  }
});

app.post('/api/auth/exchange-code', (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Code required' });
  const entry = oauthCodes.get(code);
  if (!entry) return res.status(401).json({ error: 'Invalid or expired code' });
  oauthCodes.delete(code);
  if (Date.now() - entry.createdAt > 60 * 1000) return res.status(401).json({ error: 'Code expired' });
  const user = queryOne('SELECT * FROM users WHERE username = ?', [entry.username]);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const token = createSession(user.username);
  const role = getUserRole(user.username);
  res.json({
    token, username: user.username, role,
    tester_mode: user.tester_mode || 'contributor',
    auth_provider: user.auth_provider || 'local',
    email_verified: !!user.email_verified,
    has_google: !!user.google_id,
    show_migration_banner: !user.google_id && user.auth_provider !== 'google'
  });
});

// ── Email verification ──

app.get('/api/auth/verify-email', (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).send('Token ausente');

  const user = queryOne('SELECT * FROM users WHERE verification_token = ?', [token]);
  if (!user) return res.send(verifyResultHtml('error', 'Token inválido ou já utilizado.'));
  if (new Date(user.verification_expires) < new Date()) {
    return res.send(verifyResultHtml('error', 'Token expirado. Solicite um novo na plataforma.'));
  }

  runSQL('UPDATE users SET email_verified = 1, verification_token = NULL, verification_expires = NULL WHERE id = ?', [user.id]);
  logActivity(user.username, 'email_verified', null, null, null, null, req);
  persist();

  const freshUser = queryOne('SELECT * FROM users WHERE id = ?', [user.id]);
  if (freshUser) {
    sendWelcomeEmail(freshUser).catch(e => console.error('Welcome email error:', e));
    sendWelcomeInboxMessage(freshUser.username);
  }

  res.send(verifyResultHtml('success', 'E-mail verificado com sucesso! Você já pode usar a plataforma normalmente.'));
});

function verifyResultHtml(type, message) {
  const color = type === 'success' ? '#22c55e' : '#ef4444';
  const icon = type === 'success' ? '✓' : '✗';
  return `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>leucaena.earth</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
.card{text-align:center;max-width:420px;padding:40px 32px;border:1px solid #1e293b;border-radius:16px;background:#1e293b}
.icon{font-size:48px;margin-bottom:16px;color:${color}}p{font-size:15px;line-height:1.6;color:#94a3b8;margin-top:12px}
a{display:inline-block;margin-top:20px;padding:10px 24px;background:#22c55e;color:#fff;border-radius:8px;text-decoration:none;font-weight:600}</style>
</head><body><div class="card"><div class="icon">${icon}</div><p>${message}</p><a href="https://map.leucaena.earth">Ir para a plataforma</a></div></body></html>`;
}

app.post('/api/auth/resend-verification', requireAuth, async (req, res) => {
  const user = queryOne('SELECT * FROM users WHERE username = ?', [req.username]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (user.email_verified) return res.json({ success: true, already_verified: true });
  if (!user.email) return res.status(400).json({ error: 'Nenhum e-mail cadastrado' });
  if (!resend) return res.status(500).json({ error: 'Serviço de e-mail não configurado' });

  const verifyToken = uuidv4();
  const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  runSQL('UPDATE users SET verification_token = ?, verification_expires = ? WHERE id = ?', [verifyToken, verifyExpires, user.id]);

  const baseUrl = getBaseUrl(req);
  const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${verifyToken}`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: user.email,
      subject: 'Verifique seu e-mail (leucaena.earth)',
      html: `<p>Olá <strong>${escapeHtml(user.username)}</strong>,</p>
             <p>Clique no link abaixo para verificar seu e-mail:</p>
             <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 24px;background:#22c55e;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Verificar e-mail</a></p>
             <p style="font-size:13px;color:#64748b;">Se não encontrar na caixa de entrada, verifique também a pasta de <strong>spam</strong> ou lixo eletrônico.</p>
             <p>leucaena.earth</p>`
    });
    logActivity(user.username, 'auth_resend_verification', null, null, null, null, req);
    res.json({ success: true });
  } catch (e) {
    console.error('Resend error:', e.message);
    logActivity(user.username, 'auth_resend_verification_error', null, null, { error: e.message || String(e) }, null, req);
    res.status(500).json({ error: 'Falha ao enviar e-mail' });
  }
});

// ── Link Google to existing profile ──

app.post('/api/profile/link-google', requireAuth, (req, res) => {
  const user = queryOne('SELECT * FROM users WHERE username = ?', [req.username]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (user.google_id) return res.json({ success: true, already_linked: true });
  logActivity(req.username, 'profile_link_google_init', null, null, null, null, req);
  res.json({ redirect: '/auth/google?link=true' });
});

// ── Password reset (self-service via email) ──

app.post('/api/auth/forgot-password', resetLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'E-mail é obrigatório' });

  const genericMsg = 'Se o e-mail estiver cadastrado, você receberá um link de recuperação.';

  const user = queryOne("SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1", [email.trim().toLowerCase()]);
  if (!user) return res.json({ success: true, message: genericMsg });

  if (user.auth_provider === 'google' && !user.password_hash) {
    return res.json({ success: true, google: true, message: 'Esta conta usa login Google. Use o botão "Entrar com Google".' });
  }

  if (!resend) return res.status(500).json({ error: 'Serviço de e-mail não configurado' });

  const token = uuidv4();
  const expires = new Date(Date.now() + RESET_TOKEN_TTL).toISOString();
  runSQL('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?', [token, expires, user.id]);

  const baseUrl = getBaseUrl(req);
  const resetUrl = `${baseUrl}/api/auth/reset-password?token=${token}`;
  try {
    await resend.emails.send({
      from: RESEND_FROM,
      to: user.email,
      subject: 'Redefinir sua senha (leucaena.earth)',
      html: `<p>Olá <strong>${user.full_name || user.username}</strong>,</p>
             <p>Recebemos uma solicitação para redefinir sua senha. Clique no botão abaixo:</p>
             <p><a href="${resetUrl}" style="display:inline-block;padding:12px 28px;background:#22c55e;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Redefinir Senha</a></p>
             <p>Este link expira em 30 minutos.</p>
             <p>Se você não solicitou a redefinição, ignore este e-mail.</p>
             <p>leucaena.earth</p>`
    });
  } catch (e) { console.error('Resend reset email error:', e.message); }

  logActivity(user.username, 'password_reset_requested', null, null, null, null, req);
  res.json({ success: true, message: genericMsg });
});

function resetPasswordPageHtml(type, content) {
  const color = type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6';
  const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : '🔒';
  return `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Redefinir Senha (leucaena.earth)</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
.card{text-align:center;max-width:420px;width:90%;padding:40px 32px;border:1px solid #1e293b;border-radius:16px;background:#1e293b}
.icon{font-size:48px;margin-bottom:16px;color:${color}}h2{font-size:20px;margin-bottom:16px;color:#f1f5f9}p{font-size:14px;line-height:1.6;color:#94a3b8;margin-top:8px}
input{width:100%;padding:10px 14px;margin-top:12px;border:1px solid #334155;border-radius:8px;background:#0f172a;color:#e2e8f0;font-size:14px;outline:none}
input:focus{border-color:#22c55e}
.btn{display:inline-block;margin-top:16px;padding:10px 24px;background:#22c55e;color:#fff;border:none;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;cursor:pointer;width:100%}
.btn:hover{background:#16a34a}
.error{color:#ef4444;font-size:13px;margin-top:8px;display:none}
a.link{display:inline-block;margin-top:20px;color:#22c55e;text-decoration:none;font-size:13px}
</style></head><body><div class="card"><div class="icon">${icon}</div>${content}</div></body></html>`;
}

app.get('/api/auth/reset-password', (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).send(resetPasswordPageHtml('error', '<p>Token ausente.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));

  const user = queryOne('SELECT * FROM users WHERE reset_token = ?', [token]);
  if (!user) return res.send(resetPasswordPageHtml('error', '<p>Link inválido ou já utilizado.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  if (new Date(user.reset_token_expires) < new Date()) {
    runSQL('UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = ?', [user.id]);
    return res.send(resetPasswordPageHtml('error', '<p>Link expirado. Solicite um novo na plataforma.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }

  const formHtml = `<h2>Redefinir Senha</h2>
    <p>Crie uma nova senha para <strong>${escapeHtml(user.username)}</strong></p>
    <form id="rf" method="POST" action="/api/auth/reset-password">
      <input type="hidden" name="token" value="${token}">
      <input type="password" name="password" id="pw1" placeholder="Nova senha (mínimo 3 caracteres)" required minlength="3">
      <input type="password" name="password_confirm" id="pw2" placeholder="Confirmar nova senha" required minlength="3">
      <p class="error" id="err"></p>
      <button type="submit" class="btn">Redefinir Senha</button>
    </form>
    <a class="link" href="https://map.leucaena.earth">Voltar para a plataforma</a>
    <script>document.getElementById('rf').addEventListener('submit',function(e){
      var p1=document.getElementById('pw1').value,p2=document.getElementById('pw2').value,err=document.getElementById('err');
      if(p1!==p2){e.preventDefault();err.textContent='As senhas não coincidem.';err.style.display='block';return;}
      if(p1.length<3){e.preventDefault();err.textContent='A senha deve ter pelo menos 3 caracteres.';err.style.display='block';return;}
    });</script>`;
  res.send(resetPasswordPageHtml('form', formHtml));
});

app.post('/api/auth/reset-password', resetLimiter, (req, res) => {
  const { token, password, password_confirm, username, code } = req.body;

  // Legacy admin-code flow (in-memory tokens)
  if (code && username) {
    if (!password) return res.status(400).json({ error: 'Senha obrigatória' });
    if (password.length < 3) return res.status(400).json({ error: 'A senha deve ter pelo menos 3 caracteres' });
  const entry = resetTokens.get(username.toLowerCase());
    if (!entry) return res.status(400).json({ error: 'Nenhum código de recuperação encontrado.' });
  if (Date.now() > entry.expires) {
    resetTokens.delete(username.toLowerCase());
      return res.status(400).json({ error: 'Código expirado.' });
  }
  if (entry.code !== code.trim()) return res.status(400).json({ error: 'Código inválido' });
    const u = queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (!u) return res.status(404).json({ error: 'Usuário não encontrado' });
  const hash = hashPassword(password);
  runSQL('UPDATE users SET password_hash = ? WHERE username = ?', [hash, username]);
  resetTokens.delete(username.toLowerCase());
  logActivity(username, 'password_reset_used', null, null, { flow: 'in_app' }, null, req);
  persist();
    return res.json({ success: true });
  }

  // Email-link flow (DB tokens)
  if (!token || !password) {
    return res.status(400).send(resetPasswordPageHtml('error', '<p>Dados incompletos.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }
  if (password.length < 3) {
    return res.status(400).send(resetPasswordPageHtml('error', '<p>A senha deve ter pelo menos 3 caracteres.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }
  if (password_confirm && password !== password_confirm) {
    return res.status(400).send(resetPasswordPageHtml('error', '<p>As senhas não coincidem.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }

  const user = queryOne('SELECT * FROM users WHERE reset_token = ?', [token]);
  if (!user) {
    return res.status(400).send(resetPasswordPageHtml('error', '<p>Link inválido ou já utilizado.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }
  if (new Date(user.reset_token_expires) < new Date()) {
    runSQL('UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = ?', [user.id]);
    return res.status(400).send(resetPasswordPageHtml('error', '<p>Link expirado. Solicite um novo na plataforma.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
  }

  const hash = hashPassword(password);
  runSQL('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?', [hash, user.id]);
  logActivity(user.username, 'password_reset_used', null, null, { flow: 'email_link' }, null, req);
  persist();
  res.send(resetPasswordPageHtml('success', '<h2>Senha redefinida!</h2><p>Sua senha foi atualizada com sucesso.</p><a class="link" href="https://map.leucaena.earth">Ir para a plataforma</a>'));
});

// ── Admin: user management ──

app.get('/api/admin/users', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Acesso restrito à equipe' });
  const callerIsAdminOrAbove = isAdmin(req.username);
  // Team members see all users but without email (privacy)
  const users = callerIsAdminOrAbove
    ? queryAll("SELECT id, username, created_at, full_name, occupation, description, photo, linkedin, scholar, login_count, total_time_ms, role, tester_mode, is_founder, email, last_active, auth_provider, email_verified, google_id, is_active, referral_source, referral_detail, last_location_state, last_edited_state FROM users WHERE username != 'deleted'")
    : queryAll("SELECT id, username, created_at, full_name, occupation, description, photo, linkedin, scholar, login_count, total_time_ms, role, tester_mode, is_founder, NULL as email, last_active, auth_provider, email_verified, google_id, is_active, NULL as referral_source, NULL as referral_detail, last_location_state, last_edited_state FROM users WHERE username != 'deleted'");
  const allPolys = queryAll('SELECT created_by, geometry FROM polygons WHERE deleted_at IS NULL');
  const maskMap = {};
  const areaMap = {};
  let globalMasks = 0;
  let globalAreaHa = 0;
  for (const p of allPolys) {
    const user = p.created_by;
    maskMap[user] = (maskMap[user] || 0) + 1;
    let ha = 0;
    try { ha = polygonAreaHa(JSON.parse(p.geometry)); } catch (e) { /* skip bad geometry */ }
    areaMap[user] = (areaMap[user] || 0) + ha;
    globalMasks++;
    globalAreaHa += ha;
  }
  for (const u of users) {
    u.mask_count = maskMap[u.username] || 0;
    u.mask_area_ha = Math.round((areaMap[u.username] || 0) * 100) / 100;
    u.is_immutable = !!(IMMUTABLE_USER && u.username === IMMUTABLE_USER);
  }
  const onlineUsernames = getUniqueUsers().map(u => u.username);
  res.json({ users, globalMasks, globalAreaHa: Math.round(globalAreaHa * 100) / 100, callerRole: getUserRole(req.username), onlineUsers: onlineUsernames });
});

app.get('/api/admin/users/export-csv', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const users = queryAll("SELECT id, username, created_at, full_name, description, email, login_count, total_time_ms, referral_source, referral_detail FROM users WHERE is_active = 1");
  const maskCounts = queryAll('SELECT created_by, COUNT(*) as mask_count FROM polygons WHERE deleted_at IS NULL GROUP BY created_by');
  const maskMap = {};
  for (const m of maskCounts) maskMap[m.created_by] = m.mask_count;

  const header = 'username,full_name,email,description,masks_created,login_count,total_time_hours,created_at,referral_source,referral_detail';
  const rows = users.map(u => {
    const masks = maskMap[u.username] || 0;
    const hours = ((u.total_time_ms || 0) / 3600000).toFixed(2);
    const fullName = (u.full_name || '').replace(/"/g, '""');
    const desc = (u.description || '').replace(/"/g, '""').replace(/\n/g, ' ');
    const email = (u.email || '').replace(/"/g, '""');
    const refSrc = (u.referral_source || '').replace(/"/g, '""');
    const refDet = (u.referral_detail || '').replace(/"/g, '""').replace(/\n/g, ' ');
    return `${u.username},"${fullName}","${email}","${desc}",${masks},${u.login_count || 0},${hours},${u.created_at || ''},"${refSrc}","${refDet}"`;
  });

  const csv = header + '\n' + rows.join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=leucena_users_stats.csv');
  res.send('\uFEFF' + csv);
});

app.post('/api/admin/users/create', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { username, password, email, full_name } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Usuário e senha obrigatórios' });
  if (username.length < 2 || username.length > 30) return res.status(400).json({ error: 'O usuário deve ter entre 2 e 30 caracteres' });
  if (!/^[a-z0-9.]+$/.test(username)) return res.status(400).json({ error: 'O usuário deve conter apenas letras minúsculas, números e ponto' });
  if (!/[a-z]/.test(username)) return res.status(400).json({ error: 'O usuário deve conter pelo menos uma letra' });
  if (password.length < 3) return res.status(400).json({ error: 'A senha deve ter pelo menos 3 caracteres' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'E-mail válido é obrigatório' });
  const cleanFullName = (full_name && typeof full_name === 'string') ? full_name.trim().substring(0, 100) : '';
  if (!cleanFullName) return res.status(400).json({ error: 'Nome completo é obrigatório' });

  const existing = queryOne('SELECT id FROM users WHERE username = ?', [username]);
  if (existing) return res.status(409).json({ error: 'Nome de usuário já em uso' });

  const hash = hashPassword(password);
  const now = new Date().toISOString();
  runSQL(
    'INSERT INTO users (username, password_hash, created_at, email, email_verified, auth_provider, full_name) VALUES (?, ?, ?, ?, 1, ?, ?)',
    [username, hash, now, email, 'local', cleanFullName]
  );
  logActivity(req.username, 'admin_create_user', null, null, { target_user: username, full_name: cleanFullName }, null, req);
  persist();

  const freshUser = queryOne('SELECT * FROM users WHERE username = ?', [username]);
  if (freshUser) {
    sendWelcomeEmail(freshUser).catch(e => console.error('Welcome email error:', e));
    sendWelcomeInboxMessage(freshUser.username);
  }

  res.json({ success: true, username });
});

app.put('/api/admin/users/:id/password', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { password } = req.body;
  if (!password || password.length < 3) return res.status(400).json({ error: 'A senha deve ter pelo menos 3 caracteres' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) return res.status(403).json({ error: 'Admins só podem gerenciar colaboradores e testers' });
  const hash = hashPassword(password);
  runSQL('UPDATE users SET password_hash = ? WHERE id = ?', [hash, Number(req.params.id)]);
  logActivity(req.username, 'password_change', null, null, { target_user: user.username }, null, req);
  persist();
  notifySuperAdminsOfAdminAction(req.username, 'Alteração de senha', user.username);
  res.json({ success: true });
});

app.put('/api/admin/users/:id/deactivate', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (IMMUTABLE_USER && user.username === IMMUTABLE_USER) return res.status(403).json({ error: 'Este usuário é protegido' });
  if (user.role === 'superadmin') return res.status(400).json({ error: 'Não é possível desativar um Super Admin' });
  if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) return res.status(403).json({ error: 'Admins só podem gerenciar colaboradores e testers' });
  if (!user.is_active) return res.status(400).json({ error: 'Usuário já está desativado' });

  runSQL('UPDATE users SET is_active = 0 WHERE id = ?', [Number(req.params.id)]);
  const lockedByDeactivated = queryAll('SELECT id, geometry FROM grid_cells WHERE locked_by = ?', [user.username]);
  for (const cell of lockedByDeactivated) {
    const newStatus = determineCellStatusOnUnlock(cell.id, cell.geometry);
    runSQL('UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ? WHERE id = ?', [newStatus, cell.id]);
  }

  deleteSessionsForUser(user.username);

  logActivity(req.username, 'user_deactivate', null, null, { target_user: user.username, target_role: user.role }, null, req);
  persist();
  io.emit('users:updated', getUniqueUsers());
  notifySuperAdminsOfAdminAction(req.username, 'Desativação de usuário', user.username, `Role: ${user.role}`);
  res.json({ success: true });
});

app.put('/api/admin/users/:id/reactivate', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) return res.status(403).json({ error: 'Admins só podem gerenciar colaboradores e testers' });
  if (user.is_active) return res.status(400).json({ error: 'Usuário já está ativo' });

  runSQL('UPDATE users SET is_active = 1 WHERE id = ?', [Number(req.params.id)]);
  logActivity(req.username, 'user_reactivate', null, null, { target_user: user.username, target_role: user.role }, null, req);
  persist();
  notifySuperAdminsOfAdminAction(req.username, 'Reativação de usuário', user.username, `Role: ${user.role}`);
  res.json({ success: true });
});

app.delete('/api/admin/users/:id', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (IMMUTABLE_USER && user.username === IMMUTABLE_USER) return res.status(403).json({ error: 'Este usuário é protegido' });
  if (user.role === 'superadmin') return res.status(400).json({ error: 'Não é possível excluir um Super Admin' });

  permanentlyDeleteUserAccount(user, req.username, req);
  io.emit('users:updated', getUniqueUsers());
  res.json({ success: true });
});

app.put('/api/admin/users/:id/role', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Apenas Super Admin pode alterar roles' });
  const { role } = req.body;
  const validRoles = ['superadmin', 'admin', 'team', 'contributor', 'tester'];
  if (!validRoles.includes(role)) return res.status(400).json({ error: 'Role inválido' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (IMMUTABLE_USER && user.username === IMMUTABLE_USER) {
    return res.status(403).json({ error: 'Este usuário é protegido e não pode ter sua função alterada' });
  }
  const oldRole = user.role || 'contributor';
  runSQL('UPDATE users SET role = ? WHERE id = ?', [role, Number(req.params.id)]);
  logActivity(req.username, 'role_change', null, null, { target_user: user.username, from: oldRole, to: role }, null, req);
  persist();
  res.json({ success: true });
});

app.put('/api/admin/users/:id/tester-mode', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { tester_mode } = req.body;
  if (!['team', 'contributor'].includes(tester_mode)) return res.status(400).json({ error: 'Modo inválido' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (user.role !== 'tester') return res.status(400).json({ error: 'Usuário não é tester' });
  runSQL('UPDATE users SET tester_mode = ? WHERE id = ?', [tester_mode, Number(req.params.id)]);
  logActivity(req.username, 'admin_tester_mode_set', null, null, { target_user: user.username, tester_mode }, null, req);
  persist();
  res.json({ success: true });
});

app.put('/api/tester/mode', requireAuth, (req, res) => {
  const caller = queryOne('SELECT id, role FROM users WHERE username = ?', [req.username]);
  if (!caller || caller.role !== 'tester') return res.status(403).json({ error: 'Tester only' });
  const { tester_mode } = req.body;
  if (!['team', 'contributor'].includes(tester_mode)) return res.status(400).json({ error: 'Modo inválido' });
  runSQL('UPDATE users SET tester_mode = ? WHERE id = ?', [tester_mode, caller.id]);
  logActivity(req.username, 'tester_mode_switch', null, null, { tester_mode }, null, req);
  persist();
  res.json({ success: true, tester_mode });
});

app.put('/api/admin/users/:id/username', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { new_username } = req.body;
  if (!new_username || !/^[a-z0-9.]+$/.test(new_username) || !/[a-z]/.test(new_username)) {
    return res.status(400).json({ error: 'Nome de usuário inválido. Use apenas letras minúsculas, números e ponto.' });
  }
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) return res.status(403).json({ error: 'Admins só podem gerenciar colaboradores e testers' });
  const oldUsername = user.username;
  if (oldUsername === new_username) return res.json({ success: true });
  const existing = queryOne('SELECT id FROM users WHERE username = ?', [new_username]);
  if (existing) return res.status(409).json({ error: 'Nome de usuário já em uso' });

  runSQL('UPDATE users SET username = ? WHERE id = ?', [new_username, Number(req.params.id)]);
  runSQL('UPDATE polygons SET created_by = ? WHERE created_by = ?', [new_username, oldUsername]);
  runSQL('UPDATE grid_cells SET locked_by = ? WHERE locked_by = ?', [new_username, oldUsername]);
  runSQL('UPDATE grid_cells SET finished_by = ? WHERE finished_by = ?', [new_username, oldUsername]);
  try { runSQL('UPDATE activity_logs SET username = ? WHERE username = ?', [new_username, oldUsername]); } catch (e) { /* ignore */ }
  try { runSQL('UPDATE message_queue SET recipient_username = ? WHERE recipient_username = ?', [new_username, oldUsername]); } catch (e) { /* ignore */ }

  for (const [token, sessData] of sessions.entries()) {
    const sessUsername = typeof sessData === 'string' ? sessData : sessData.username;
    if (sessUsername === oldUsername) {
      if (typeof sessData === 'string') {
        sessions.set(token, new_username);
      } else {
        sessData.username = new_username;
      }
    }
  }
  try { runSQL('UPDATE sessions SET username = ? WHERE username = ?', [new_username, oldUsername]); } catch (e) { /* best effort */ }

  logActivity(req.username, 'username_change', null, null, { from: oldUsername, to: new_username }, null, req);
  persist();
  notifySuperAdminsOfAdminAction(req.username, 'Renomeação de usuário', oldUsername, `Novo username: ${new_username}`);
  res.json({ success: true, old_username: oldUsername, new_username });
});

app.put('/api/admin/users/:id/verify', requireAuth, async (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (user.email_verified) return res.json({ success: true, already_verified: true });
  runSQL('UPDATE users SET email_verified = 1, verification_token = NULL, verification_expires = NULL WHERE id = ?', [Number(req.params.id)]);
  logActivity(req.username, 'admin_verify_email', null, null, { target_user: user.username }, null, req);
  persist();

  const freshUser = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (freshUser) {
    sendWelcomeEmail(freshUser).catch(e => console.error('Welcome email error:', e));
    sendWelcomeInboxMessage(freshUser.username);
  }

  res.json({ success: true });
});

app.put('/api/admin/users/:id/founder', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { is_founder } = req.body;
  const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  if (!['superadmin', 'admin', 'team'].includes(user.role)) return res.status(400).json({ error: 'Apenas membros da equipe podem ser Idealizadores' });
  runSQL('UPDATE users SET is_founder = ? WHERE id = ?', [is_founder ? 1 : 0, Number(req.params.id)]);
  logActivity(req.username, 'founder_toggle', null, null, { target_user: user.username, is_founder: !!is_founder }, null, req);
  persist();
  res.json({ success: true });
});

// ── Batch operations (superadmin only) ──

app.post('/api/admin/batch/verify', requireAuth, async (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  let verified = 0, skipped = 0;
  for (const id of ids) {
    const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(id)]);
    if (!user) { skipped++; continue; }
    if (user.email_verified) { skipped++; continue; }
    runSQL('UPDATE users SET email_verified = 1, verification_token = NULL, verification_expires = NULL WHERE id = ?', [Number(id)]);
    logActivity(req.username, 'admin_verify_email', null, null, { target_user: user.username, batch: true }, null, req);
    const freshUser = queryOne('SELECT * FROM users WHERE id = ?', [Number(id)]);
    if (freshUser) {
      sendWelcomeEmail(freshUser).catch(e => console.error('Welcome email error:', e));
      sendWelcomeInboxMessage(freshUser.username);
    }
    verified++;
  }
  persist();
  res.json({ success: true, verified, skipped });
});

app.post('/api/admin/batch/deactivate', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  let processed = 0;
  for (const id of ids) {
    const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(id)]);
    if (!user || user.role === 'superadmin' || user.is_active === 0) continue;
    if (IMMUTABLE_USER && user.username === IMMUTABLE_USER) continue;
    if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) continue;
    const lockedCells = queryAll('SELECT id, geometry FROM grid_cells WHERE locked_by = ?', [user.username]);
    for (const c of lockedCells) {
      const newStatus = determineCellStatusOnUnlock(c.id, c.geometry);
      runSQL('UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ? WHERE id = ?', [newStatus, c.id]);
    }
    runSQL('UPDATE users SET is_active = 0 WHERE id = ?', [Number(id)]);
    logActivity(req.username, 'user_deactivate', null, null, { target_user: user.username, batch: true }, null, req);
    processed++;
  }
  persist();
  io.emit('grid:refresh');
  res.json({ success: true, processed });
});

app.post('/api/admin/batch/reactivate', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  let processed = 0;
  for (const id of ids) {
    const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(id)]);
    if (!user || user.is_active === 1) continue;
    if (!isSuperAdmin(req.username) && ['admin', 'superadmin', 'team'].includes(user.role)) continue;
    runSQL('UPDATE users SET is_active = 1 WHERE id = ?', [Number(id)]);
    logActivity(req.username, 'user_reactivate', null, null, { target_user: user.username, batch: true }, null, req);
    processed++;
  }
  persist();
  res.json({ success: true, processed });
});

app.post('/api/admin/batch/delete', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  const isRemote = !!process.env.DATA_PATH;
  const REMOTE_BATCH_LIMIT = 5;
  if (isRemote && ids.length > REMOTE_BATCH_LIMIT) {
    return res.status(400).json({ error: `Limite de ${REMOTE_BATCH_LIMIT} exclusões por vez no ambiente remoto. Selecione menos usuários.` });
  }
  let deleted = 0;
  for (const id of ids) {
    const user = queryOne('SELECT * FROM users WHERE id = ?', [Number(id)]);
    if (!user || user.role === 'superadmin') continue;
    if (IMMUTABLE_USER && user.username === IMMUTABLE_USER) continue;
    permanentlyDeleteUserAccount(user, req.username, req);
    deleted++;
  }
  io.emit('users:updated', getUniqueUsers());
  res.json({ success: true, deleted });
});

// [REMOVED] admin reset-token route; password reset is now self-service via email

// [REMOVED] /api/admin/passcode; passcode system removed

// ── Inbox: messages ──

// Build the "Mensagem enviada por …" footer line. Superadmins were getting
// notifications without enough context to know who actually wrote (only the
// username), so we now render "Display Name (@username) <email>" whenever
// we can resolve the sender's profile.
function _renderSenderFooter(senderProfile, senderUsername) {
  const name = senderProfile && senderProfile.full_name ? String(senderProfile.full_name).trim() : '';
  const uname = (senderProfile && senderProfile.username) || senderUsername || '';
  const email = senderProfile && senderProfile.email ? String(senderProfile.email).trim() : '';
  const safeUname = escapeHtml(uname);
  const handle = `<a href="https://map.leucaena.earth/?u=${encodeURIComponent(uname)}">@${safeUname}</a>`;
  let line;
  if (name) {
    line = `<strong>${escapeHtml(name)}</strong> (${handle})`;
  } else {
    line = `<strong>${handle}</strong>`;
  }
  if (email) line += ` &lt;${escapeHtml(email)}&gt;`;
  return `<p style="font-size:12px;color:#888;">Mensagem enviada por ${line} via leucaena.earth</p>`;
}

// Resolves a username to the row we store in `users` (full_name, email, role)
// so callers don't have to thread the lookup through every email path.
function _lookupSenderProfile(username) {
  if (!username) return null;
  return queryOne('SELECT username, full_name, email, role FROM users WHERE username = ?', [username]);
}

async function sendInboxEmails(senderUsername, subject, body, recipients) {
  const results = [];
  if (!resend) return results;
  const senderProfile = _lookupSenderProfile(senderUsername);
  const senderFooter = _renderSenderFooter(senderProfile, senderUsername);
  // Subject prefix with the sender's display name (or username) so the
  // superadmin can scan their inbox and know who wrote without opening each
  // email. Username is always included so cross-referencing is unambiguous.
  const senderLabel = senderProfile && senderProfile.full_name
    ? `${senderProfile.full_name} (@${senderUsername})`
    : `@${senderUsername}`;
  const subjectLine = `[leucaena.earth] ${subject} — ${senderLabel}`;
  for (const u of recipients) {
    try {
      await resend.emails.send({
        from: RESEND_FROM,
        to: u.email,
        subject: subjectLine,
        html: `<p>Olá <strong>${escapeHtml(u.full_name || u.username)}</strong>,</p>
               <p>${sanitizeMessageHtml(body).replace(/\n/g, '<br>')}</p>
               <hr>${senderFooter}
               <p style="font-size:12px;color:#888;"><a href="https://map.leucaena.earth">Abrir plataforma</a></p>`
      });
      results.push({ username: u.username, sent: true });
    } catch (e) {
      console.error('Inbox email error:', u.username, e.message);
      results.push({ username: u.username, sent: false, error: e.message });
    }
  }
  return results;
}

function inboxVisibilityCondition() {
  // Visibility tiers:
  //   1) regular reach (target=all to contributors, direct target,
  //      admins-target, sender-of-non-system, or superadmin sees-all-non-system)
  //   2) is_system messages (welcome / news templates) bypass both the sender
  //      view and the superadmin "see-all" rule — only the explicit target
  //      sees them, so the admin's inbox doesn't drown in auto-generated copies
  //   3) gating: stop leaking inbox history older than the requester's account
  return `(
    (m.target = 'all' AND ? IN (SELECT username FROM users WHERE role = 'contributor'))
    OR (m.target = 'list' AND EXISTS (
      SELECT 1 FROM message_queue q
      WHERE q.message_id IN (m.id, COALESCE(m.reply_to, -1)) AND q.recipient_username = ?
    ))
    OR m.target = ?
    OR (m.target = 'admins' AND ? IN (SELECT username FROM users WHERE role = 'superadmin'))
    OR (m.sender = ? AND COALESCE(m.is_system, 0) = 0)
    OR (
      ? IN (SELECT username FROM users WHERE role = 'superadmin')
      AND COALESCE(m.is_system, 0) = 0
    )
  )
  AND (
    m.sender = ?
    OR m.target = ?
    OR m.created_at >= COALESCE((SELECT created_at FROM users WHERE username = ?), '1970-01-01')
  )`;
}

function inboxVisibilityParams(username) {
  return [username, username, username, username, username, username, username, username, username];
}

app.post('/api/admin/messages', requireAuth, messageLimiter, async (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { subject, body, target, allow_reply, images } = req.body;
  const textErr = validateMessageText(subject, body);
  if (textErr) return res.status(400).json({ error: textErr });
  const limitErr = checkMessageLimits(req.username);
  if (limitErr) return res.status(429).json(limitErr);
  let cleanImages = null;
  try { cleanImages = validateMessageImages(images); } catch (e) { return res.status(400).json({ error: e.message }); }
  const cleanTarget = (target || 'all').trim();
  if (cleanTarget !== 'all') {
    const targetUser = queryOne('SELECT id FROM users WHERE username = ?', [cleanTarget]);
    if (!targetUser) return res.status(404).json({ error: 'Target user not found' });
  }
  const allowReply = allow_reply === false || allow_reply === 0 ? 0 : 1;
  const imagesJson = cleanImages.length > 0 ? JSON.stringify(cleanImages) : null;
  const now = new Date().toISOString();
  runSQL('INSERT INTO messages (sender, subject, body, target, allow_reply, images, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.username, subject.trim(), sanitizeMessageHtml(body.trim()), cleanTarget, allowReply, imagesJson, now]);
  const msg = queryOne('SELECT * FROM messages WHERE sender = ? AND created_at = ? ORDER BY id DESC LIMIT 1', [req.username, now]);
  logActivity(req.username, 'inbox_message_sent', null, msg ? String(msg.id) : null, { target: cleanTarget, subject: subject.trim(), allow_reply: allowReply }, null, req);

  let recipients;
  if (cleanTarget === 'all') {
    recipients = queryAll("SELECT username, email, full_name FROM users WHERE is_active = 1 AND role = 'contributor' AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'");
  } else {
    recipients = queryAll("SELECT username, email, full_name FROM users WHERE username = ? AND is_active = 1 AND email IS NOT NULL AND TRIM(email) != ''", [cleanTarget]);
  }
  const superadminsCc = queryAll("SELECT username, email, full_name FROM users WHERE role = 'superadmin' AND is_active = 1 AND username != ? AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'", [req.username]);
  const seen = new Set(recipients.map(r => r.username));
  for (const sa of superadminsCc) { if (!seen.has(sa.username)) recipients.push(sa); }
  const emailResults = await sendInboxEmails(req.username, subject.trim(), body.trim(), recipients);

  io.emit('inbox:new', { id: msg ? msg.id : null, subject: subject.trim(), sender: req.username, target: cleanTarget, created_at: now });
  res.json({ success: true, messageId: msg ? msg.id : null, emailResults });
});

// ── Email queue (daily batch sender) ──
//
// Resend's free tier caps outbound email per day. When an admin broadcasts to
// many collaborators we cannot deliver in a single shot, so we store the
// per-recipient envelopes in `message_queue` and drain at most
// EMAIL_DAILY_LIMIT entries per day (default 80; override with env). Recipients
// are sorted by polygon count
// descending, so the most active mappers always hear from us first.
const EMAIL_DAILY_LIMIT = parseInt(process.env.EMAIL_DAILY_LIMIT || '80', 10);
const EMAIL_QUEUE_TICK_MS = 5 * 60 * 1000; // 5 min — cheap and self-correcting.

function _todayUtcDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function _startOfTodayUtcIso() {
  return _todayUtcDateStr() + 'T00:00:00.000Z';
}

function _emailsSentToday() {
  // Counts both immediate sends from /api/admin/messages and queue-drained sends.
  // Immediate sends don't go through the queue, so we conservatively count any
  // queue row marked 'sent' since UTC midnight as the floor of today's usage.
  const row = queryOne(
    "SELECT COUNT(*) AS n FROM message_queue WHERE status = 'sent' AND sent_at >= ?",
    [_startOfTodayUtcIso()]
  );
  return row ? Number(row.n || 0) : 0;
}

function _remainingEmailBudgetToday() {
  return Math.max(0, EMAIL_DAILY_LIMIT - _emailsSentToday());
}

async function _sendOneQueueRow(row, msg) {
  if (!resend) {
    runSQL("UPDATE message_queue SET status = 'failed', last_error = ?, attempts = attempts + 1 WHERE id = ?",
      ['email provider not configured', row.id]);
    return false;
  }
  try {
    const senderProfile = _lookupSenderProfile(msg.sender);
    const senderFooter = _renderSenderFooter(senderProfile, msg.sender);
    const senderLabel = senderProfile && senderProfile.full_name
      ? `${senderProfile.full_name} (@${msg.sender})`
      : `@${msg.sender}`;
    await resend.emails.send({
      from: RESEND_FROM,
      to: row.recipient_email,
      subject: `[leucaena.earth] ${msg.subject} — ${senderLabel}`,
      html: `<p>Olá <strong>${escapeHtml(row.recipient_full_name || row.recipient_username)}</strong>,</p>
             <p>${sanitizeMessageHtml(msg.body).replace(/\n/g, '<br>')}</p>
             <hr>${senderFooter}
             <p style="font-size:12px;color:#888;"><a href="https://map.leucaena.earth">Abrir plataforma</a></p>`
    });
    runSQL("UPDATE message_queue SET status = 'sent', sent_at = ?, attempts = attempts + 1, last_error = NULL WHERE id = ?",
      [new Date().toISOString(), row.id]);
    return true;
  } catch (e) {
    const errMsg = (e && e.message) ? String(e.message).slice(0, 500) : 'unknown error';
    console.error('Queue email error:', row.recipient_username, errMsg);
    runSQL("UPDATE message_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?", [errMsg, row.id]);
    // Hard-fail after 3 attempts so we don't block the queue forever.
    if ((row.attempts || 0) + 1 >= 3) {
      runSQL("UPDATE message_queue SET status = 'failed' WHERE id = ?", [row.id]);
    }
    return false;
  }
}

let _drainingQueue = false;
async function drainMessageQueueDueToday() {
  if (_drainingQueue) return { skipped: true };
  _drainingQueue = true;
  try {
    const today = _todayUtcDateStr();
    const remaining = _remainingEmailBudgetToday();
    if (remaining <= 0) return { sent: 0, failed: 0, remainingBudget: 0 };

    const due = queryAll(
      `SELECT * FROM message_queue
       WHERE status = 'pending' AND scheduled_for <= ?
       ORDER BY scheduled_for ASC, priority DESC, id ASC
       LIMIT ?`,
      [today, remaining]
    );
    let sent = 0, failed = 0;
    for (const row of due) {
      const msg = queryOne('SELECT id, sender, subject, body FROM messages WHERE id = ?', [row.message_id]);
      if (!msg) {
        runSQL("UPDATE message_queue SET status = 'failed', last_error = 'parent message missing' WHERE id = ?", [row.id]);
        failed++;
        continue;
      }
      const ok = await _sendOneQueueRow(row, msg);
      if (ok) sent++; else failed++;
    }
    if (sent > 0 || failed > 0) {
      try { persist(); } catch (e) { /* best-effort */ }
      console.log(`[email-queue] drained ${sent} sent, ${failed} failed (budget left: ${_remainingEmailBudgetToday()})`);
    }
    return { sent, failed, remainingBudget: _remainingEmailBudgetToday() };
  } finally {
    _drainingQueue = false;
  }
}

// Build the daily delivery plan for a recipient list. Returns an array
// of `{ date: 'YYYY-MM-DD', count: N }` describing how the recipients will be
// spread across days, given today's remaining budget.
function _planDailyDelivery(totalRecipients, startingBudget) {
  const plan = [];
  if (totalRecipients <= 0) return plan;
  let remaining = totalRecipients;
  let dayOffset = 0;
  let budget = Math.max(0, Math.min(startingBudget, EMAIL_DAILY_LIMIT));
  // Day 0 (today) uses whatever budget we have left for today, then each
  // following day gets the full EMAIL_DAILY_LIMIT.
  while (remaining > 0) {
    const slot = dayOffset === 0 ? budget : EMAIL_DAILY_LIMIT;
    const take = Math.min(slot, remaining);
    if (take > 0) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() + dayOffset);
      plan.push({ date: d.toISOString().slice(0, 10), count: take });
      remaining -= take;
    }
    dayOffset++;
    if (dayOffset > 365) break; // safety cap, should never hit
  }
  return plan;
}

app.post('/api/admin/messages/batch', requireAuth, messageLimiter, async (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const { subject, body, usernames, allow_reply, images, target_kind } = req.body;
  const textErr = validateMessageText(subject, body);
  if (textErr) return res.status(400).json({ error: textErr });
  const limitErr = checkMessageLimits(req.username);
  if (limitErr) return res.status(429).json(limitErr);

  let cleanImages = null;
  try { cleanImages = validateMessageImages(images); } catch (e) { return res.status(400).json({ error: e.message }); }

  // Resolve the recipient roster, joined with mask_count for ordering. We
  // count polygons via `created_by` (the polygons table uses that column,
  // not `username`).
  let recipients;
  if (target_kind === 'all_collaborators') {
    recipients = queryAll(`
      SELECT u.username, u.email, u.full_name,
             COALESCE((SELECT COUNT(*) FROM polygons p WHERE p.created_by = u.username AND p.deleted_at IS NULL), 0) AS mask_count
      FROM users u
      WHERE u.is_active = 1 AND u.role = 'contributor'
        AND u.email IS NOT NULL AND TRIM(u.email) != ''
        AND u.username != 'deleted'
    `);
  } else {
    if (!Array.isArray(usernames) || usernames.length === 0) {
      return res.status(400).json({ error: 'usernames array required' });
    }
    const cleanList = [...new Set(usernames.map(s => String(s || '').trim()).filter(Boolean))];
    if (cleanList.length === 0) return res.status(400).json({ error: 'usernames array required' });
    const placeholders = cleanList.map(() => '?').join(',');
    recipients = queryAll(`
      SELECT u.username, u.email, u.full_name,
             COALESCE((SELECT COUNT(*) FROM polygons p WHERE p.created_by = u.username AND p.deleted_at IS NULL), 0) AS mask_count
      FROM users u
      WHERE u.username IN (${placeholders})
        AND u.is_active = 1
        AND u.email IS NOT NULL AND TRIM(u.email) != ''
    `, cleanList);
  }

  recipients = recipients.filter(r => r && r.email);
  if (recipients.length === 0) return res.status(400).json({ error: 'No deliverable recipients (need active users with email).' });

  // Sort: most polygons first, alphabetical tiebreak.
  recipients.sort((a, b) => (b.mask_count || 0) - (a.mask_count || 0)
    || String(a.username || '').localeCompare(String(b.username || '')));

  const allowReply = allow_reply === false || allow_reply === 0 ? 0 : 1;
  const imagesJson = cleanImages.length > 0 ? JSON.stringify(cleanImages) : null;
  const now = new Date().toISOString();
  // One messages row per batch — UI shows it as a single broadcast. "All
  // collaborators" uses target='all'; a hand-picked list (e.g. one state) uses
  // target='list', whose inbox visibility is resolved through message_queue so
  // only the listed recipients see it.
  const batchTarget = target_kind === 'all_collaborators' ? 'all' : 'list';
  // recipients_meta lets the sender's inbox show the actual recipient list as a
  // single thread instead of replicating per-user. We persist sender-visible
  // metadata: usernames, full names, and whether this was an "all collaborators"
  // broadcast so the UI can render "Todos os colaboradores (N)" instead of an
  // exhaustive list when appropriate.
  const recipientsMeta = {
    kind: target_kind === 'all_collaborators' ? 'all_collaborators' : 'list',
    total: recipients.length,
    usernames: recipients.map(r => r.username),
    names: recipients.reduce((acc, r) => { acc[r.username] = r.full_name || null; return acc; }, {})
  };
  const recipientsMetaJson = JSON.stringify(recipientsMeta);
  runSQL('INSERT INTO messages (sender, subject, body, target, allow_reply, images, recipients_meta, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [req.username, subject.trim(), sanitizeMessageHtml(body.trim()), batchTarget, allowReply, imagesJson, recipientsMetaJson, now]);
  const msg = queryOne('SELECT * FROM messages WHERE sender = ? AND created_at = ? ORDER BY id DESC LIMIT 1', [req.username, now]);
  if (!msg) return res.status(500).json({ error: 'Failed to persist message' });

  // Plan the daily distribution.
  const startingBudget = _remainingEmailBudgetToday();
  const plan = _planDailyDelivery(recipients.length, startingBudget);

  // Insert queue rows: walk recipients in priority order, advancing through plan slots.
  let recipientIdx = 0;
  for (const slot of plan) {
    for (let k = 0; k < slot.count && recipientIdx < recipients.length; k++) {
      const r = recipients[recipientIdx++];
      runSQL(
        `INSERT INTO message_queue
           (message_id, recipient_username, recipient_email, recipient_full_name, scheduled_for, priority, status, attempts, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?)`,
        [msg.id, r.username, r.email, r.full_name || null, slot.date, Number(r.mask_count || 0), now]
      );
    }
  }
  persist();

  logActivity(req.username, 'inbox_message_batch', null, String(msg.id),
    { subject: subject.trim(), total: recipients.length, plan, allow_reply: allowReply }, null, req);
  io.emit('inbox:new', {
    id: msg.id, subject: subject.trim(), sender: req.username, target: batchTarget, created_at: now,
    recipients: batchTarget === 'list' ? recipients.map(r => r.username) : undefined
  });

  // Drain today's slice immediately (best-effort; the worker covers retries).
  const drained = await drainMessageQueueDueToday();

  res.json({
    success: true,
    messageId: msg.id,
    total: recipients.length,
    plan,
    sentToday: drained.sent || 0,
    failedToday: drained.failed || 0,
    dailyLimit: EMAIL_DAILY_LIMIT,
    remainingBudgetToday: _remainingEmailBudgetToday()
  });
});

app.get('/api/admin/messages/:id/recipients', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const msgId = Number(req.params.id);
  const msg = queryOne('SELECT id, sender, recipients_meta FROM messages WHERE id = ?', [msgId]);
  if (!msg) return res.status(404).json({ error: 'Message not found' });
  // Pull live delivery status from message_queue (covers batch sends). The
  // client merges this with recipients_meta to show "delivered/pending/failed"
  // chips next to each recipient.
  const queueRows = queryAll(
    `SELECT recipient_username AS username, recipient_full_name AS full_name,
            recipient_email AS email, status, scheduled_for, sent_at, attempts, last_error
     FROM message_queue WHERE message_id = ? ORDER BY scheduled_for ASC, priority DESC, id ASC`,
    [msgId]
  );
  let meta = null;
  if (msg.recipients_meta) {
    try { meta = JSON.parse(msg.recipients_meta); } catch (e) { meta = null; }
  }
  res.json({ id: msg.id, meta, queue: queueRows });
});

app.get('/api/admin/messages/queue/status', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const today = _todayUtcDateStr();
  const perDay = queryAll(
    `SELECT scheduled_for AS date, status, COUNT(*) AS n
     FROM message_queue
     WHERE status IN ('pending', 'failed')
     GROUP BY scheduled_for, status
     ORDER BY scheduled_for ASC`
  );
  const sentToday = _emailsSentToday();
  res.json({
    today,
    dailyLimit: EMAIL_DAILY_LIMIT,
    sentToday,
    remainingBudgetToday: _remainingEmailBudgetToday(),
    upcoming: perDay
  });
});

app.post('/api/messages/send', requireAuth, messageLimiter, async (req, res) => {
  const { subject, body, images } = req.body;
  const textErr = validateMessageText(subject, body);
  if (textErr) return res.status(400).json({ error: textErr });
  const limitErr = checkMessageLimits(req.username);
  if (limitErr) return res.status(429).json(limitErr);
  let cleanImages = null;
  try { cleanImages = validateMessageImages(images); } catch (e) { return res.status(400).json({ error: e.message }); }
  const imagesJson = cleanImages.length > 0 ? JSON.stringify(cleanImages) : null;
  const now = new Date().toISOString();
  runSQL('INSERT INTO messages (sender, subject, body, target, allow_reply, images, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
    [req.username, subject.trim(), sanitizeMessageHtml(body.trim()), 'admins', imagesJson, now]);
  const msg = queryOne('SELECT * FROM messages WHERE sender = ? AND created_at = ? ORDER BY id DESC LIMIT 1', [req.username, now]);
  logActivity(req.username, 'inbox_message_to_admin', null, msg ? String(msg.id) : null, { subject: subject.trim() }, null, req);

  const superadmins = queryAll("SELECT username, email, full_name FROM users WHERE role = 'superadmin' AND is_active = 1 AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'");
  const emailResults = await sendInboxEmails(req.username, subject.trim(), body.trim(), superadmins);

  io.emit('inbox:new', { id: msg ? msg.id : null, subject: subject.trim(), sender: req.username, target: 'admins', created_at: now });
  res.json({ success: true, messageId: msg ? msg.id : null, emailResults });
});

app.post('/api/messages/reply', requireAuth, messageLimiter, async (req, res) => {
  const { parent_id, body } = req.body;
  if (!parent_id || !body) return res.status(400).json({ error: 'parent_id and body are required' });
  if (typeof body !== 'string' || stripHtmlTags(body).length === 0) return res.status(400).json({ error: 'body cannot be empty' });
  if (stripHtmlTags(body).length > MSG_BODY_MAX) return res.status(400).json({ error: `Mensagem deve ter no máximo ${MSG_BODY_MAX} caracteres` });
  const limitErr = checkMessageLimits(req.username);
  if (limitErr) return res.status(429).json(limitErr);
  const parent = queryOne('SELECT * FROM messages WHERE id = ?', [Number(parent_id)]);
  if (!parent) return res.status(404).json({ error: 'Original message not found' });
  if (!parent.allow_reply) return res.status(403).json({ error: 'Replies are not allowed on this message' });

  const requesterRole = queryOne('SELECT role FROM users WHERE username = ?', [req.username]);
  const isRecipient = isSuperAdmin(req.username)
    || (parent.target === 'all' && requesterRole && requesterRole.role === 'contributor')
    || (parent.target === 'list' && !!queryOne(
      'SELECT 1 AS ok FROM message_queue WHERE message_id IN (?, ?) AND recipient_username = ?',
      [parent.id, parent.reply_to || -1, req.username]))
    || parent.target === req.username
    || (parent.target === 'admins' && isSuperAdmin(req.username))
    || parent.sender === req.username;
  if (!isRecipient) return res.status(403).json({ error: 'You are not a recipient of this message' });

  const replyTarget = parent.sender === req.username ? parent.target : parent.sender;
  const { images } = req.body;
  let cleanImages = null;
  try { cleanImages = validateMessageImages(images); } catch (e) { return res.status(400).json({ error: e.message }); }
  const imagesJson = cleanImages.length > 0 ? JSON.stringify(cleanImages) : null;
  const replySubject = parent.subject.startsWith('Re: ') ? parent.subject : 'Re: ' + parent.subject;
  const now = new Date().toISOString();
  runSQL('INSERT INTO messages (sender, subject, body, target, reply_to, allow_reply, images, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
    [req.username, replySubject, sanitizeMessageHtml(body.trim()), replyTarget, parent.id, imagesJson, now]);
  const msg = queryOne('SELECT * FROM messages WHERE sender = ? AND created_at = ? ORDER BY id DESC LIMIT 1', [req.username, now]);
  logActivity(req.username, 'inbox_message_reply', null, msg ? String(msg.id) : null, { parent_id, subject: replySubject }, null, req);

  let recipients;
  if (replyTarget === 'all') {
    recipients = queryAll("SELECT username, email, full_name FROM users WHERE is_active = 1 AND role = 'contributor' AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'");
  } else if (replyTarget === 'admins') {
    recipients = queryAll("SELECT username, email, full_name FROM users WHERE role = 'superadmin' AND is_active = 1 AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'");
  } else {
    recipients = queryAll("SELECT username, email, full_name FROM users WHERE username = ? AND is_active = 1 AND email IS NOT NULL AND TRIM(email) != ''", [replyTarget]);
  }
  const superadminsCc = queryAll("SELECT username, email, full_name FROM users WHERE role = 'superadmin' AND is_active = 1 AND username != ? AND email IS NOT NULL AND TRIM(email) != '' AND username != 'deleted'", [req.username]);
  const seen = new Set(recipients.map(r => r.username));
  for (const sa of superadminsCc) { if (!seen.has(sa.username)) recipients.push(sa); }
  const emailResults = await sendInboxEmails(req.username, replySubject, body.trim(), recipients);

  io.emit('inbox:new', { id: msg ? msg.id : null, subject: replySubject, sender: req.username, target: replyTarget, created_at: now });
  res.json({ success: true, messageId: msg ? msg.id : null, emailResults });
});

app.get('/api/messages', requireAuth, (req, res) => {
  const cond = inboxVisibilityCondition();
  const messages = queryAll(
    `SELECT m.*, mr.read_at,
            u.full_name AS sender_full_name,
            u.role AS sender_role
     FROM messages m
     LEFT JOIN message_reads mr ON mr.message_id = m.id AND mr.username = ?
     LEFT JOIN users u ON u.username = m.sender
     WHERE ${cond}
     ORDER BY m.created_at DESC
     LIMIT 100`,
    [req.username, ...inboxVisibilityParams(req.username)]
  );
  res.json(messages);
});

app.put('/api/messages/:id/read', requireAuth, (req, res) => {
  const msgId = Number(req.params.id);
  const msg = queryOne('SELECT id FROM messages WHERE id = ?', [msgId]);
  if (!msg) return res.status(404).json({ error: 'Message not found' });
  const already = queryOne('SELECT message_id FROM message_reads WHERE message_id = ? AND username = ?', [msgId, req.username]);
  if (!already) {
    runSQL('INSERT INTO message_reads (message_id, username, read_at) VALUES (?, ?, ?)', [msgId, req.username, new Date().toISOString()]);
    logActivity(req.username, 'inbox_message_read', null, String(msgId), null, null, req);
  }
  res.json({ success: true });
});

app.get('/api/messages/unread-count', requireAuth, (req, res) => {
  const cond = inboxVisibilityCondition();
  const params = [...inboxVisibilityParams(req.username), req.username, req.username];
  const row = queryOne(
    `SELECT COUNT(*) as cnt FROM messages m
     WHERE ${cond}
     AND m.sender != ?
     AND NOT EXISTS (SELECT 1 FROM message_reads mr WHERE mr.message_id = m.id AND mr.username = ?)`,
    params
  );
  const count = row ? row.cnt : 0;
  if (count > 0) console.log(`[inbox] ${req.username} has ${count} unread message(s)`);
  res.json({ count });
});

app.delete('/api/messages/:id', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Apenas Super Admin pode apagar mensagens' });
  const msgId = Number(req.params.id);
  const msg = queryOne('SELECT * FROM messages WHERE id = ?', [msgId]);
  if (!msg) return res.status(404).json({ error: 'Mensagem não encontrada' });
  runSQL('DELETE FROM message_reads WHERE message_id = ?', [msgId]);
  runSQL('UPDATE messages SET reply_to = NULL WHERE reply_to = ?', [msgId]);
  runSQL('DELETE FROM messages WHERE id = ?', [msgId]);
  logActivity(req.username, 'inbox_message_delete', null, String(msgId), { subject: msg.subject, sender: msg.sender }, null, req);
  res.json({ success: true });
});

app.post('/api/messages/batch', requireAuth, (req, res) => {
  const { action, ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids required' });
  if (action === 'delete') {
    if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Apenas Super Admin' });
    for (const id of ids) {
      runSQL('DELETE FROM message_reads WHERE message_id = ?', [Number(id)]);
      runSQL('UPDATE messages SET reply_to = NULL WHERE reply_to = ?', [Number(id)]);
      runSQL('DELETE FROM messages WHERE id = ?', [Number(id)]);
    }
    logActivity(req.username, 'inbox_batch_delete', null, null, { count: ids.length, ids }, null, req);
    return res.json({ success: true, affected: ids.length });
  }
  if (action === 'mark_read') {
    const now = new Date().toISOString();
    for (const id of ids) {
      const already = queryOne('SELECT message_id FROM message_reads WHERE message_id = ? AND username = ?', [Number(id), req.username]);
      if (!already) runSQL('INSERT INTO message_reads (message_id, username, read_at) VALUES (?, ?, ?)', [Number(id), req.username, now]);
    }
    return res.json({ success: true, affected: ids.length });
  }
  if (action === 'mark_unread') {
    for (const id of ids) {
      runSQL('DELETE FROM message_reads WHERE message_id = ? AND username = ?', [Number(id), req.username]);
    }
    return res.json({ success: true, affected: ids.length });
  }
  return res.status(400).json({ error: 'Invalid action' });
});

app.get('/api/admin/logs', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Equipe ou admin apenas' });
  const format = req.query.format || 'json';
  const minutes = req.query.minutes ? Number(req.query.minutes) : null;
  let logs;
  if (minutes && minutes > 0) {
    const since = new Date(Date.now() - minutes * 60 * 1000).toISOString();
    logs = queryAll('SELECT * FROM activity_logs WHERE timestamp >= ? ORDER BY timestamp DESC', [since]);
  } else {
    logs = queryAll('SELECT * FROM activity_logs ORDER BY timestamp DESC');
  }
  if (format === 'csv') {
    const header = 'id,timestamp,username,role,action,cell_id,object_id,details\n';
    const rows = logs.map(l =>
      `${l.id},${l.timestamp},${l.username || ''},${l.role || ''},${l.action},${l.cell_id || ''},${l.object_id || ''},"${(l.details || '').replace(/"/g, '""')}"`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=activity_logs_${ACTIVITY_LOG_RETENTION_DAYS}d.csv`);
    return res.send(header + rows);
  }
  res.json(logs);
});

// Phase 8 — retention status + on-demand trigger (super admin).
// Returns counts + last run; POST runs the purge synchronously and returns the result.
app.get('/api/admin/logs/retention', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const totalRow = queryOne('SELECT COUNT(*) AS cnt FROM activity_logs');
  const cutoff = new Date(Date.now() - ACTIVITY_LOG_RETENTION_MS).toISOString();
  const oldRow = queryOne('SELECT COUNT(*) AS cnt FROM activity_logs WHERE timestamp < ?', [cutoff]);
  res.json({
    retentionDays: ACTIVITY_LOG_RETENTION_DAYS,
    totalRows: totalRow ? totalRow.cnt : 0,
    oldRowsPendingPurge: oldRow ? oldRow.cnt : 0,
    cutoff,
    lastRun: _lastRetentionRun,
    lastRunDeleted: _lastRetentionDeleted
  });
});

app.post('/api/admin/logs/retention/run', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const result = purgeOldActivityLogs();
  logActivity(req.username, 'admin_logs_retention_run', null, null, { deleted: result.deleted }, null, req);
  res.json({ retentionDays: ACTIVITY_LOG_RETENTION_DAYS, ...result });
});

app.post('/api/log', requireAuth, (req, res) => {
  const events = req.body;
  if (!Array.isArray(events)) return res.status(400).json({ error: 'Expected array' });
  const max = Math.min(events.length, 50);
  for (let i = 0; i < max; i++) {
    const e = events[i];
    // Pass req so each batched event carries device/UA context; cheap because
    // we parse the UA once per insert and the columns are tiny strings.
    logActivity(req.username, e.action || 'unknown', e.cell_id || null, e.object_id || null, e.details || null, null, req);
  }
  res.json({ logged: max });
});

app.get('/api/admin/db-info', requireAuth, (req, res) => {
  if (!isAdmin(req.username)) return res.status(403).json({ error: 'Admin only' });
  const dataPath = process.env.DATA_PATH || path.join(__dirname, 'data');
  res.json({
    dbPath: DB_PATH,
    dataPath,
    hasPersistentDisk: !!process.env.DATA_PATH,
    hint: process.env.DATA_PATH ? 'Persistent disk configured. DB should survive deploys.' : 'No DATA_PATH set. Add a Render Persistent Disk (mount /data) and set env DATA_PATH=/data to keep the DB across deploys.'
  });
});

// ── Backup ──

const BACKUP_DIR = path.join(process.env.DATA_PATH || path.join(__dirname, 'data'), 'backups');
const MAX_BACKUPS = 10;

function createBackup() {
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    persist();
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const dest = path.join(BACKUP_DIR, `leucena_${ts}.db`);
    fs.copyFileSync(DB_PATH, dest);

    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.endsWith('.db'))
      .sort()
      .reverse();
    for (let i = MAX_BACKUPS; i < files.length; i++) {
      fs.unlinkSync(path.join(BACKUP_DIR, files[i]));
    }
    // Phase 1: optional copy to S3-compatible object storage (Cloudflare R2 recommended — free tier).
    backupRemote.queueRemoteBackup(dest);
    return dest;
  } catch (e) {
    console.error('Backup failed:', e.message);
    return null;
  }
}

setInterval(createBackup, 6 * 60 * 60 * 1000);

app.get('/api/admin/backup', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  persist();
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  res.setHeader('Content-Disposition', `attachment; filename="leucena_backup_${ts}.db"`);
  res.setHeader('Content-Type', 'application/octet-stream');
  const data = fs.readFileSync(DB_PATH);
  logActivity(req.username, 'db_backup_download', null, null, null, null, req);
  res.send(data);
});

app.get('/api/admin/backups', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.endsWith('.db'))
      .sort()
      .reverse()
      .map(f => ({ name: f, size: fs.statSync(path.join(BACKUP_DIR, f)).size }));
    res.json({ backups: files, dir: BACKUP_DIR });
  } catch (e) { res.json({ backups: [], dir: BACKUP_DIR }); }
});

app.post('/api/admin/backup', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const dest = createBackup();
  if (dest) {
    logActivity(req.username, 'db_backup_manual', null, null, null, null, req);
    res.json({ success: true, file: path.basename(dest), remote: backupRemote.getRemoteBackupStatus() });
  } else {
    res.status(500).json({ error: 'Backup failed' });
  }
});

// Off-site backup status (R2 / S3-compatible). Does not expose secrets.
app.get('/api/admin/backup-remote/status', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  res.json(backupRemote.getRemoteBackupStatus());
});

// ── Countries Metadata Cache (for GeoIP & API validation) ──
let _countriesMetaList = null;
let _countriesByCode = {};
let _countriesByIso2 = {};
function _ensureCountriesMeta() {
  if (_countriesMetaList) return;
  try {
    const p = path.join(__dirname, 'public', 'data', 'countries-meta.json');
    _countriesMetaList = JSON.parse(fs.readFileSync(p, 'utf8'));
    _countriesByCode = {};
    _countriesByIso2 = {};
    for (const c of _countriesMetaList) {
      _countriesByCode[c.code] = c;
      if (c.iso2) _countriesByIso2[c.iso2.toUpperCase()] = c;
    }
  } catch (e) {
    _countriesMetaList = [];
  }
}

// ── REST API ──

app.get('/api/geo', (req, res) => {
  _ensureCountriesMeta();
  const sim = req.query.sim_country ? String(req.query.sim_country).trim().toUpperCase() : '';
  const candidates = [
    sim ? { val: sim, src: 'sim_query' } : null,
    req.headers['cf-ipcountry'] ? { val: String(req.headers['cf-ipcountry']).trim().toUpperCase(), src: 'cf-ipcountry' } : null,
    req.headers['x-vercel-ip-country'] ? { val: String(req.headers['x-vercel-ip-country']).trim().toUpperCase(), src: 'x-vercel-ip-country' } : null,
    req.headers['cloudfront-viewer-country'] ? { val: String(req.headers['cloudfront-viewer-country']).trim().toUpperCase(), src: 'cloudfront-viewer-country' } : null,
    req.headers['x-appengine-country'] ? { val: String(req.headers['x-appengine-country']).trim().toUpperCase(), src: 'x-appengine-country' } : null,
    req.headers['x-country-code'] ? { val: String(req.headers['x-country-code']).trim().toUpperCase(), src: 'x-country-code' } : null,
    req.headers['x-nf-country'] ? { val: String(req.headers['x-nf-country']).trim().toUpperCase(), src: 'x-nf-country' } : null
  ].filter(Boolean);

  for (const c of candidates) {
    if (!c.val || c.val === 'XX' || c.val === 'T1' || c.val === 'UNKNOWN') continue;
    if (c.val.length === 2) {
      const meta = _countriesByIso2[c.val];
      return res.json({
        iso2: c.val,
        country: meta ? meta.code : null,
        supported: !!meta,
        source: c.src
      });
    }
    if (c.val.length === 3) {
      const meta = _countriesByCode[c.val];
      return res.json({
        iso2: meta ? meta.iso2 : null,
        country: meta ? meta.code : c.val,
        supported: !!meta,
        source: c.src
      });
    }
  }
  res.json({ iso2: null, country: null, supported: false, source: 'none' });
});

app.get('/api/countries', (req, res) => {
  const rows = queryAll(`
    SELECT COALESCE(gc.country, 'BRA') AS country,
           COUNT(gc.id) AS cell_count,
           SUM(CASE WHEN gc.grid_status = 'finished' THEN 1 ELSE 0 END) AS finished_count,
           SUM(CASE WHEN gc.grid_status IN ('mapping', 'in_use') THEN 1 ELSE 0 END) AS mapping_count,
           SUM(CASE WHEN gc.grid_status = 'not_yet_finished' THEN 1 ELSE 0 END) AS tomap_count,
           COALESCE(SUM(gc.numpoints), 0) AS points_registered
      FROM grid_cells gc
     GROUP BY COALESCE(gc.country, 'BRA')
     ORDER BY country
  `);
  const polyRows = queryAll(`
    SELECT COALESCE(gc.country, 'BRA') AS country,
           COUNT(p.id) AS polygon_count,
           COALESCE(SUM(p.area_ha), 0) AS polygon_area_ha
      FROM polygons p
      JOIN grid_cells gc ON gc.id = p.grid_cell_id
     WHERE p.deleted_at IS NULL
     GROUP BY COALESCE(gc.country, 'BRA')
  `);
  const polyByCountry = {};
  for (const r of polyRows) {
    polyByCountry[r.country] = {
      polygon_count: r.polygon_count || 0,
      polygon_area_ha: Math.round((r.polygon_area_ha || 0) * 100) / 100
    };
  }
  let totalCells = 0, totalFinished = 0, totalMapping = 0, totalTomap = 0, totalPoints = 0;
  let totalPolys = 0, totalAreaHa = 0;
  for (const r of rows) {
    const p = polyByCountry[r.country] || { polygon_count: 0, polygon_area_ha: 0 };
    r.polygon_count = p.polygon_count;
    r.polygon_area_ha = p.polygon_area_ha;
    totalCells += r.cell_count || 0;
    totalFinished += r.finished_count || 0;
    totalMapping += r.mapping_count || 0;
    totalTomap += r.tomap_count || 0;
    totalPoints += r.points_registered || 0;
    totalPolys += r.polygon_count;
    totalAreaHa += r.polygon_area_ha;
  }
  res.json({
    countries: rows,
    totals: {
      country_count: rows.length,
      cell_count: totalCells,
      finished_count: totalFinished,
      mapping_count: totalMapping,
      tomap_count: totalTomap,
      points_registered: totalPoints,
      polygon_count: totalPolys,
      polygon_area_ha: Math.round(totalAreaHa * 100) / 100
    }
  });
});

// ── City search fallback proxy (Photon + Nominatim) when Google Places/Geocoding APIs are disabled ──
const _citySearchCache = new Map();
const CITY_SEARCH_CACHE_TTL_MS = 10 * 60 * 1000;
const CITY_SEARCH_CACHE_MAX = 300;

function _httpsGetJson(url, headers = {}, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const httpsMod = require('https');
    const req = httpsMod.get(url, { headers }, (resp) => {
      if (resp.statusCode && resp.statusCode >= 400) {
        resp.resume();
        return reject(new Error('HTTP ' + resp.statusCode));
      }
      let raw = '';
      resp.setEncoding('utf8');
      resp.on('data', (chunk) => { raw += chunk; });
      resp.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(timeoutMs, () => { req.destroy(new Error('Timeout')); });
  });
}

app.get('/api/cities/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const lang = String(req.query.lang || 'en').trim().toLowerCase().slice(0, 2);
  const latBias = req.query.lat != null ? Number(req.query.lat) : null;
  const lngBias = req.query.lng != null ? Number(req.query.lng) : null;
  if (q.length < 2) return res.json({ results: [] });

  const cacheKey = `${q.toLowerCase()}|${lang}|${Number.isFinite(latBias) ? latBias.toFixed(1) : ''}|${Number.isFinite(lngBias) ? lngBias.toFixed(1) : ''}`;
  const cached = _citySearchCache.get(cacheKey);
  if (cached && (Date.now() - cached.ts) < CITY_SEARCH_CACHE_TTL_MS) {
    return res.json({ results: cached.results, source: cached.source });
  }

  let results = [];
  let source = 'none';

  // 1. Try Photon (Komoot/OSM) — fast prefix autocomplete for cities worldwide
  try {
    const photonLang = (lang === 'en' || lang === 'de' || lang === 'fr') ? lang : 'default';
    let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=${photonLang}&layer=city&layer=locality&layer=district`;
    if (Number.isFinite(latBias) && Number.isFinite(lngBias)) {
      url += `&lat=${latBias.toFixed(4)}&lon=${lngBias.toFixed(4)}`;
    }
    const data = await _httpsGetJson(url, { 'User-Agent': 'leucaena.earth/1.0' }, 4500);
    if (data && Array.isArray(data.features) && data.features.length > 0) {
      const seen = new Set();
      for (const f of data.features) {
        const p = f.properties || {};
        const coords = f.geometry && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : null;
        if (!coords || coords.length < 2) continue;
        const main = p.name || p.city || p.locality || q;
        const secParts = [];
        if (p.state && p.state !== main) secParts.push(p.state);
        if (p.country && p.country !== main) secParts.push(p.country);
        const sec = secParts.join(', ');
        const dedupeKey = `${main.toLowerCase()}|${sec.toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        let viewport = null;
        if (Array.isArray(p.extent) && p.extent.length === 4) {
          // Photon extent: [minLon, maxLat, maxLon, minLat]
          const [w, n, e, s] = p.extent.map(Number);
          if ([w, n, e, s].every(Number.isFinite)) {
            viewport = { south: Math.min(s, n), west: w, north: Math.max(s, n), east: e };
          }
        }
        results.push({
          main,
          sec,
          description: sec ? `${main}, ${sec}` : main,
          lat: Number(coords[1]),
          lng: Number(coords[0]),
          viewport,
          country_iso2: p.countrycode ? String(p.countrycode).toUpperCase() : null
        });
        if (results.length >= 6) break;
      }
      if (results.length > 0) source = 'photon';
    }
  } catch (_) {}

  // 2. Fallback to OpenStreetMap Nominatim if Photon returned nothing
  if (results.length === 0) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=${encodeURIComponent(lang)}&q=${encodeURIComponent(q)}`;
      const data = await _httpsGetJson(nomUrl, { 'User-Agent': 'leucaena.earth/1.0 (contact@leucaena.earth)' }, 5000);
      if (Array.isArray(data) && data.length > 0) {
        const seen = new Set();
        for (const r of data) {
          const lat = Number(r.lat);
          const lng = Number(r.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
          const addr = r.address || {};
          const main = r.name || addr.city || addr.town || addr.village || addr.municipality || (r.display_name || '').split(',')[0].trim();
          const secParts = [];
          if (addr.state && addr.state !== main) secParts.push(addr.state);
          if (addr.country && addr.country !== main) secParts.push(addr.country);
          const sec = secParts.join(', ');
          const dedupeKey = `${main.toLowerCase()}|${sec.toLowerCase()}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          let viewport = null;
          if (Array.isArray(r.boundingbox) && r.boundingbox.length === 4) {
            const [s, n, w, e] = r.boundingbox.map(Number);
            if ([s, n, w, e].every(Number.isFinite)) {
              viewport = { south: s, west: w, north: n, east: e };
            }
          }
          results.push({
            main,
            sec,
            description: sec ? `${main}, ${sec}` : (r.display_name || main),
            lat,
            lng,
            viewport,
            country_iso2: addr.country_code ? String(addr.country_code).toUpperCase() : null
          });
          if (results.length >= 6) break;
        }
        if (results.length > 0) source = 'nominatim';
      }
    } catch (_) {}
  }

  if (_citySearchCache.size >= CITY_SEARCH_CACHE_MAX) {
    const firstKey = _citySearchCache.keys().next().value;
    if (firstKey) _citySearchCache.delete(firstKey);
  }
  _citySearchCache.set(cacheKey, { ts: Date.now(), results, source });
  res.json({ results, source });
});

app.get('/api/states', (req, res) => {
  const rows = queryAll(`
    SELECT gcs.state,
           COUNT(DISTINCT gcs.grid_cell_id) AS cell_count,
           SUM(CASE WHEN gc.grid_status = 'finished' THEN 1 ELSE 0 END) AS finished_count,
           SUM(CASE WHEN gc.grid_status IN ('mapping', 'in_use') THEN 1 ELSE 0 END) AS mapping_count,
           SUM(CASE WHEN gc.grid_status = 'not_yet_finished' THEN 1 ELSE 0 END) AS tomap_count,
           COALESCE(SUM(gc.numpoints), 0) AS points_registered
    FROM grid_cell_states gcs
    JOIN grid_cells gc ON gc.id = gcs.grid_cell_id
    WHERE COALESCE(gc.country, 'BRA') = 'BRA'
    GROUP BY gcs.state
    ORDER BY gcs.state
  `);
  // Polygon aggregates per state (Brazil only).
  const polyRows = queryAll(`
    SELECT gcs.state,
           COUNT(p.id) AS polygon_count,
           COALESCE(SUM(p.area_ha), 0) AS polygon_area_ha
    FROM grid_cell_states gcs
    JOIN grid_cells gc ON gc.id = gcs.grid_cell_id
    JOIN polygons p ON p.grid_cell_id = gcs.grid_cell_id
    WHERE p.deleted_at IS NULL
      AND COALESCE(gc.country, 'BRA') = 'BRA'
    GROUP BY gcs.state
  `);
  const polyByState = {};
  for (const r of polyRows) {
    polyByState[r.state] = {
      polygon_count: r.polygon_count || 0,
      polygon_area_ha: Math.round((r.polygon_area_ha || 0) * 100) / 100
    };
  }
  for (const r of rows) {
    const p = polyByState[r.state] || { polygon_count: 0, polygon_area_ha: 0 };
    r.polygon_count = p.polygon_count;
    r.polygon_area_ha = p.polygon_area_ha;
  }
  // True Brazil-wide aggregates (strictly scoped to country = 'BRA').
  const totalsRow = queryOne(`
    SELECT COUNT(DISTINCT gc.id) AS cell_count,
           SUM(CASE WHEN gc.grid_status = 'finished' THEN 1 ELSE 0 END) AS finished_count,
           SUM(CASE WHEN gc.grid_status IN ('mapping', 'in_use') THEN 1 ELSE 0 END) AS mapping_count,
           SUM(CASE WHEN gc.grid_status = 'not_yet_finished' THEN 1 ELSE 0 END) AS tomap_count,
           COALESCE(SUM(gc.numpoints), 0) AS points_registered
    FROM grid_cells gc
    WHERE COALESCE(gc.country, 'BRA') = 'BRA'
  `);
  const polyTotals = queryOne(`
    SELECT COUNT(p.id) AS polygon_count,
           COALESCE(SUM(p.area_ha), 0) AS polygon_area_ha
    FROM polygons p
    JOIN grid_cells gc ON gc.id = p.grid_cell_id
    WHERE p.deleted_at IS NULL
      AND COALESCE(gc.country, 'BRA') = 'BRA'
  `);
  res.json({
    states: rows,
    totals: {
      cell_count: totalsRow ? totalsRow.cell_count || 0 : 0,
      finished_count: totalsRow ? totalsRow.finished_count || 0 : 0,
      mapping_count: totalsRow ? totalsRow.mapping_count || 0 : 0,
      tomap_count: totalsRow ? totalsRow.tomap_count || 0 : 0,
      points_registered: totalsRow ? totalsRow.points_registered || 0 : 0,
      polygon_count: polyTotals ? polyTotals.polygon_count || 0 : 0,
      polygon_area_ha: polyTotals ? Math.round((polyTotals.polygon_area_ha || 0) * 100) / 100 : 0
    }
  });
});

app.get('/api/states/:uf/stats', (req, res) => {
  const uf = String(req.params.uf).trim().toUpperCase();
  if (!/^[A-Z]{2,3}$/.test(uf)) {
    return res.status(400).json({ error: 'Código de região inválido. Use UF (2 letras) ou código ISO3 (3 letras).' });
  }
  const cellIds = uf.length === 3
    ? queryAll("SELECT id AS grid_cell_id FROM grid_cells WHERE COALESCE(country, 'BRA') = ?", [uf])
    : queryAll('SELECT DISTINCT grid_cell_id FROM grid_cell_states WHERE UPPER(state) = ?', [uf]);
  if (cellIds.length === 0) {
    return res.json({ state: uf, cells: 0, by_status: {}, masks: 0, mask_area_ha: 0, points: 0 });
  }
  const ids = cellIds.map(r => r.grid_cell_id);
  const ph = ids.map(() => '?').join(',');
  const statusRows = queryAll(`SELECT grid_status, COUNT(*) as cnt FROM grid_cells WHERE id IN (${ph}) GROUP BY grid_status`, ids);
  const byStatus = {};
  let totalCells = 0;
  for (const r of statusRows) { byStatus[r.grid_status] = r.cnt; totalCells += r.cnt; }
  const maskRow = queryOne(`SELECT COUNT(*) as cnt, COALESCE(SUM(area_ha), 0) as area FROM polygons WHERE deleted_at IS NULL AND grid_cell_id IN (${ph})`, ids);
  const ptRow = queryOne(`SELECT COALESCE(SUM(numpoints), 0) as pts FROM grid_cells WHERE id IN (${ph})`, ids);
  res.json({
    state: uf,
    cells: totalCells,
    by_status: byStatus,
    masks: maskRow ? maskRow.cnt : 0,
    mask_area_ha: maskRow ? Math.round(maskRow.area * 100) / 100 : 0,
    points: ptRow ? ptRow.pts : 0
  });
});

app.get('/api/grid', (req, res) => {
  const countryQ = req.query.country;
  const stateQ = req.query.state;
  const baseSql = "SELECT id, fid, grid_id, geometry, grid_status, numpoints, locked_by, locked_at, updated_at, worked_by, finished_by, COALESCE(country, 'BRA') AS country FROM grid_cells";
  let cells;
  const rawCode = (countryQ != null && String(countryQ).trim() !== '')
    ? String(countryQ).trim().toUpperCase()
    : (stateQ != null && String(stateQ).trim() !== '' ? String(stateQ).trim().toUpperCase() : null);

  if (rawCode) {
    if (/^[A-Z]{2}$/.test(rawCode)) {
      const cellIds = queryAll(
        `SELECT DISTINCT gcs.grid_cell_id
           FROM grid_cell_states gcs
           JOIN grid_cells gc ON gc.id = gcs.grid_cell_id
          WHERE UPPER(gcs.state) = ? AND COALESCE(gc.country, 'BRA') = 'BRA'`,
        [rawCode]
      );
      if (cellIds.length === 0) {
        return res.json({ type: 'FeatureCollection', features: [] });
      }
      const placeholders = cellIds.map(() => '?').join(',');
      cells = queryAll(`${baseSql} WHERE id IN (${placeholders})`, cellIds.map(r => r.grid_cell_id));
    } else if (/^[A-Z]{3}$/.test(rawCode)) {
      cells = queryAll(`${baseSql} WHERE COALESCE(country, 'BRA') = ?`, [rawCode]);
      if (cells.length === 0) {
        return res.json({ type: 'FeatureCollection', features: [] });
      }
    } else {
      return res.status(400).json({ error: 'Parâmetro de região inválido. Use UF de 2 letras (ex: SP) ou código de país de 3 letras (ex: USA).' });
    }
  } else {
    cells = queryAll(`${baseSql} WHERE COALESCE(country, 'BRA') = 'BRA'`);
  }

  const loadedIds = cells.map(c => c.id);
  const stateMap = {};
  const maskStats = {};
  if (loadedIds.length > 0) {
    if (loadedIds.length <= 900) {
      const idPh = loadedIds.map(() => '?').join(',');
      const stateRows = queryAll(`SELECT grid_cell_id, state FROM grid_cell_states WHERE grid_cell_id IN (${idPh})`, loadedIds);
      for (const r of stateRows) {
        if (!stateMap[r.grid_cell_id]) stateMap[r.grid_cell_id] = [];
        stateMap[r.grid_cell_id].push(r.state);
      }
      const polyRows = queryAll(`SELECT grid_cell_id, COALESCE(area_ha,0) as area_ha, geometry, created_by FROM polygons WHERE deleted_at IS NULL AND grid_cell_id IN (${idPh})`, loadedIds);
      for (const p of polyRows) {
        const cid = p.grid_cell_id;
        if (!maskStats[cid]) maskStats[cid] = { cnt: 0, ha: 0, authors: new Set() };
        maskStats[cid].cnt++;
        let ha = Number(p.area_ha);
        if (!ha || ha <= 0) {
          try { ha = polygonAreaHa(JSON.parse(p.geometry)); } catch (e) { ha = 0; }
        }
        maskStats[cid].ha += ha;
        if (p.created_by && p.created_by !== 'deleted') maskStats[cid].authors.add(p.created_by);
      }
    } else {
      const idSet = new Set(loadedIds);
      const stateRows = queryAll('SELECT grid_cell_id, state FROM grid_cell_states');
      for (const r of stateRows) {
        if (!idSet.has(r.grid_cell_id)) continue;
        if (!stateMap[r.grid_cell_id]) stateMap[r.grid_cell_id] = [];
        stateMap[r.grid_cell_id].push(r.state);
      }
      const polyRows = queryAll('SELECT grid_cell_id, COALESCE(area_ha,0) as area_ha, geometry, created_by FROM polygons WHERE deleted_at IS NULL');
      for (const p of polyRows) {
        const cid = p.grid_cell_id;
        if (!idSet.has(cid)) continue;
        if (!maskStats[cid]) maskStats[cid] = { cnt: 0, ha: 0, authors: new Set() };
        maskStats[cid].cnt++;
        let ha = Number(p.area_ha);
        if (!ha || ha <= 0) {
          try { ha = polygonAreaHa(JSON.parse(p.geometry)); } catch (e) { ha = 0; }
        }
        maskStats[cid].ha += ha;
        if (p.created_by && p.created_by !== 'deleted') maskStats[cid].authors.add(p.created_by);
      }
    }
  }
  for (const cid of Object.keys(maskStats)) {
    const m = maskStats[cid];
    m.ha = Math.round(m.ha * 10) / 10;
    m.mapped_by = m.authors.size ? [...m.authors].sort().join(',') : null;
  }
  const features = cells.map(c => {
    const ms = maskStats[c.id] || { cnt: 0, ha: 0, mapped_by: null };
    return {
      type: 'Feature',
      properties: {
        id: c.id,
        fid: c.fid,
        grid_id: c.grid_id || String(c.fid),
        country: c.country || 'BRA',
        grid_status: c.grid_status,
        numpoints: c.numpoints || 0,
        locked_by: c.locked_by,
        locked_at: c.locked_at,
        updated_at: c.updated_at,
        worked_by: c.worked_by || null,
        finished_by: c.finished_by || null,
        states: stateMap[c.id] || [],
        mask_count: ms.cnt,
        mask_area_ha: ms.ha,
        mapped_by: ms.mapped_by || null
      },
      geometry: JSON.parse(c.geometry)
    };
  });
  res.json({ type: 'FeatureCollection', features });
});

app.put('/api/grid/:id/status', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const username = req.username;
  const valid = ['not_yet_finished', 'in_use', 'mapping', 'no_points', 'finished'];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: `Status inválido. Deve ser um dos seguintes: ${valid.join(', ')}` });
  }

  if (status === 'finished' && !isTeamOrAbove(username)) {
    return res.status(403).json({ error: 'Colaboradores não podem finalizar células' });
  }

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [Number(id)]);
  if (!cell) return res.status(404).json({ error: 'Célula não encontrada' });

  if (cell.locked_by && cell.locked_by !== username && !isAdmin(username)) {
    return res.status(409).json({ error: `Célula bloqueada por ${cell.locked_by}` });
  }

  const now = new Date().toISOString();
  let finishedBy = cell.finished_by;
  if (status === 'finished') {
    finishedBy = username;
  }

  runSQL('UPDATE grid_cells SET grid_status = ?, finished_by = ?, updated_at = ? WHERE id = ?',
    [status, finishedBy, now, Number(id)]);

  io.emit('cell:statusChanged', { cellId: Number(id), status, username, finished_by: finishedBy });
  persist();
  res.json({ success: true });
});

// Lock: cell → in_use, append locker to worked_by (comma-separated attribution trail).
app.post('/api/grid/:id/lock', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const username = req.username;

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [Number(id)]);
  if (!cell) return res.status(404).json({ error: 'Célula não encontrada' });

  if (cell.locked_by && cell.locked_by !== username) {
    return res.status(409).json({ error: `Célula já está bloqueada por ${cell.locked_by}` });
  }

  const now = new Date().toISOString();

  let workedBy = cell.worked_by ? cell.worked_by.split(',') : [];
  if (!workedBy.includes(username)) {
    workedBy.push(username);
  }

  runSQL(
    'UPDATE grid_cells SET locked_by = ?, locked_at = ?, grid_status = \'in_use\', worked_by = ?, updated_at = ? WHERE id = ?',
    [username, now, workedBy.join(','), now, Number(id)]
  );

  const workedByStr = workedBy.join(',');
  const cellName = cell.grid_id || String(cell.fid);
  io.emit('cell:locked', { cellId: Number(id), username, cellName });
  io.emit('cell:statusChanged', { cellId: Number(id), status: 'in_use', username, worked_by: workedByStr });
  logActivity(username, 'cell_lock', Number(id), null, { prev_status: cell.grid_status }, null, req);
  const cellStateRow = queryOne('SELECT state FROM grid_cell_states WHERE grid_cell_id = ? LIMIT 1', [Number(id)]);
  if (cellStateRow) {
    runSQL('UPDATE users SET last_edited_state = ? WHERE username = ?', [cellStateRow.state, username]);
  }
  persist();
  res.json({ success: true, worked_by: workedByStr });
});

app.post('/api/grid/:id/heartbeat', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [Number(id)]);
  if (!cell || cell.locked_by !== req.username) return res.status(400).json({ error: 'Not locked by you' });
  runSQL('UPDATE grid_cells SET locked_at = ? WHERE id = ?', [new Date().toISOString(), Number(id)]);
  res.json({ success: true });
});

// Unlock: clear lock; if client sends not_yet_finished, refine to mapping / no_points / not_yet_finished; finished runs validateFinished.
app.post('/api/grid/:id/unlock', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const username = req.username;

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [Number(id)]);
  if (!cell) return res.status(404).json({ error: 'Célula não encontrada' });

  if (cell.locked_by && cell.locked_by !== username) {
    return res.status(409).json({ error: `Célula bloqueada por ${cell.locked_by}, não por ${username}` });
  }

  const now = new Date().toISOString();
  let newStatus = status || 'not_yet_finished';
  let finishedBy = cell.finished_by;
  let workedBy = cell.worked_by;

  // Colaboradores (e testers em modo colaborador) nunca finalizam; só equipe ou acima.
  if (newStatus === 'finished' && !isTeamOrAbove(username)) {
    return res.status(403).json({ error: 'Colaboradores não podem finalizar células' });
  }

  if (newStatus === 'finished') {
    const masksForFinish = queryAll('SELECT id FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL LIMIT 1', [Number(id)]);
    if (masksForFinish.length === 0) {
      const cellGeomFin = JSON.parse(cell.geometry);
      const unvalidatedPts = queryAll('SELECT id, geometry FROM occurrence_points WHERE status = 0')
        .filter(p => {
          const g = JSON.parse(p.geometry);
          return isLngLatInsideCellGeometry(cellGeomFin, g.coordinates[0], g.coordinates[1]);
        });
      if (unvalidatedPts.length > 0) {
        return res.status(400).json({
          error: `Não é possível finalizar: ${unvalidatedPts.length} ponto(s) ainda não validado(s). Valide todos os pontos antes de finalizar.`,
          uncoveredPointIds: unvalidatedPts.map(p => p.id)
        });
      }
      finishedBy = username;
    } else {
    const validation = validateFinished(Number(id));
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error, uncoveredPointIds: validation.uncoveredPointIds || [] });
    }
    finishedBy = username;
    }
  }

  if (newStatus === 'not_yet_finished') {
    const masks = queryAll('SELECT id FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL LIMIT 1', [Number(id)]);
    if (masks.length > 0) {
      newStatus = 'mapping';
    } else {
      finishedBy = null;
      workedBy = null;
      const cellGeom = JSON.parse(cell.geometry);
      const allPoints = queryAll('SELECT geometry FROM occurrence_points');
      const hasPoints = allPoints.some(p => {
        const g = JSON.parse(p.geometry);
        return isLngLatInsideCellGeometry(cellGeom, g.coordinates[0], g.coordinates[1]);
      });
      if (!hasPoints) newStatus = 'no_points';
    }
  }

  runSQL(
    'UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ?, finished_by = ?, worked_by = ?, updated_at = ? WHERE id = ?',
    [newStatus, finishedBy, workedBy, now, Number(id)]
  );

  const cellSummary = getCellMaskSummary(Number(id));
  const unlockCellName = cell.grid_id || String(cell.fid);

  io.emit('cell:unlocked', { cellId: Number(id), username, cellName: unlockCellName });
  io.emit('cell:statusChanged', {
    cellId: Number(id),
    status: newStatus,
    username,
    finished_by: finishedBy,
    worked_by: workedBy,
    mask_count: cellSummary.mask_count,
    mask_area_ha: cellSummary.mask_area_ha,
    mapped_by: cellSummary.mapped_by
  });
  logActivity(username, 'cell_unlock', Number(id), null, { newStatus }, null, req);
  persist();
  res.json({
    success: true,
    status: newStatus,
    maskCount: cellSummary.mask_count,
    areaHa: cellSummary.mask_area_ha,
    finished_by: finishedBy || null,
    worked_by: workedBy || null,
    mapped_by: cellSummary.mapped_by
  });
});

// ── Polygons ──

app.get('/api/polygons', (req, res) => {
  const { grid_cell_id } = req.query;
  let polys;
  if (grid_cell_id) {
    polys = queryAll('SELECT * FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL', [Number(grid_cell_id)]);
  } else {
    polys = queryAll('SELECT * FROM polygons WHERE deleted_at IS NULL');
  }
  const roleCache = {};
  function creatorRole(username) {
    if (!username) return 'contributor';
    if (roleCache[username] !== undefined) return roleCache[username];
    const u = queryOne('SELECT role, tester_mode FROM users WHERE username = ?', [username]);
    let r = (u && u.role) || 'contributor';
    if (r === 'superadmin') r = 'admin';
    if (r === 'tester') r = (u && u.tester_mode) || 'contributor';
    roleCache[username] = r;
    return roleCache[username];
  }
  const features = polys.map(p => ({
    type: 'Feature',
    properties: {
      id: p.id,
      grid_cell_id: p.grid_cell_id,
      created_by: p.created_by,
      created_by_role: creatorRole(p.created_by),
      created_at: p.created_at,
      updated_at: p.updated_at,
      area_ha: p.area_ha || 0,
      // Phase 6 — QC review state. Defaults to 'unreviewed' for legacy rows
      // that pre-date the migration (also handled by db.js backfill).
      qc_status: p.qc_status || 'unreviewed',
      qc_by: p.qc_by || null,
      qc_at: p.qc_at || null,
      upload_corrected_at: p.upload_corrected_at || null,
      upload_corrected_by: p.upload_corrected_by || null
    },
    geometry: JSON.parse(p.geometry)
  }));
  res.json({ type: 'FeatureCollection', features });
});

app.post('/api/polygons', requireAuth, requireVerified, (req, res) => {
  const { grid_cell_id, geometry: rawGeometry } = req.body;
  const username = req.username;
  if (!rawGeometry || !grid_cell_id) {
    return res.status(400).json({ error: 'geometry e grid_cell_id obrigatórios' });
  }

  // Phase 3: server-side geometry validation (area, closure, self-intersection)
  const validResult = validatePolygonGeometry(rawGeometry);
  if (!validResult.ok) return res.status(422).json({ error: validResult.error });
  const geometry = validResult.geometry; // auto-cleaned version

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [Number(grid_cell_id)]);
  if (!cell) return res.status(404).json({ error: 'Célula do grid não encontrada' });
  if (cell.locked_by && cell.locked_by !== username) {
    return res.status(409).json({ error: `Célula bloqueada por ${cell.locked_by}` });
  }

  const id = uuidv4();
  const now = new Date().toISOString();
  const areaHa = Math.round(validResult.area_ha * 100000) / 100000;
  // Phase 6 — auto-approve when the author is admin/team. They're the same
  // people who would do QC, so forcing their own work through the queue would
  // just waste their time. Contributor work always lands as 'unreviewed'.
  const effRole = getEffectiveRole(username);
  const autoApprove = effRole === 'admin' || effRole === 'superadmin' || effRole === 'team';
  const qcStatus = autoApprove ? 'approved' : 'unreviewed';
  const qcBy = autoApprove ? username : null;
  const qcAt = autoApprove ? now : null;
  runSQL(
    'INSERT INTO polygons (id, grid_cell_id, geometry, created_by, created_at, updated_at, area_ha, qc_status, qc_by, qc_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, Number(grid_cell_id), JSON.stringify(geometry), username || 'anonymous', now, now, areaHa, qcStatus, qcBy, qcAt]
  );

  const polyRole = effRole === 'superadmin' ? 'admin' : effRole;
  const polygon = { id, grid_cell_id: Number(grid_cell_id), geometry, created_by: username, created_by_role: polyRole, created_at: now, updated_at: now, area_ha: areaHa, qc_status: qcStatus, qc_by: qcBy, qc_at: qcAt };
  const cellSummary = getCellMaskSummary(Number(grid_cell_id));
  io.emit('polygon:created', {
    ...polygon,
    cell_mask_count: cellSummary.mask_count,
    cell_mask_area_ha: cellSummary.mask_area_ha,
    cell_mapped_by: cellSummary.mapped_by
  });
  if (!isSuperAdmin(username)) bumpStat(isMobileUA(req) ? 'mask_count_mobile' : 'mask_count_desktop');
  logActivity(username, 'polygon_create', Number(grid_cell_id), id, null, null, req);
  persist();
  res.json({ ...polygon, cell_summary: cellSummary });
});

app.put('/api/polygons/:id', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const { geometry: rawGeometry } = req.body;
  const username = req.username;

  const poly = queryOne('SELECT * FROM polygons WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!poly) return res.status(404).json({ error: 'Polígono não encontrado' });

  if (poly.created_by !== username && !isTeamOrAbove(username)) {
    return res.status(403).json({ error: `Este polígono pertence a ${poly.created_by}` });
  }

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [poly.grid_cell_id]);
  // team+ (team, admin, superadmin) bypass the cell-lock check because Phase 6
  // QC review needs to refine polygons without taking a lock (and possibly
  // without disturbing whoever else is editing the cell). Regular users still
  // need to hold the lock.
  if (cell && cell.locked_by && cell.locked_by !== username && !isTeamOrAbove(username)) {
    return res.status(409).json({ error: `Célula bloqueada por ${cell.locked_by}` });
  }

  // Phase 3: server-side geometry validation
  const validResult = validatePolygonGeometry(rawGeometry);
  if (!validResult.ok) return res.status(422).json({ error: validResult.error });
  const geometry = validResult.geometry;

  const now = new Date().toISOString();
  const areaHa = Math.round(validResult.area_ha * 100000) / 100000;
  runSQL('UPDATE polygons SET geometry = ?, updated_at = ?, area_ha = ? WHERE id = ?', [JSON.stringify(geometry), now, areaHa, id]);

  io.emit('polygon:updated', { id, geometry, updated_at: now, area_ha: areaHa });
  logActivity(username, 'polygon_edit', poly.grid_cell_id, id, null, null, req);
  persist();
  res.json({ success: true, area_ha: areaHa });
});

app.delete('/api/polygons/:id', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const username = req.username;

  const poly = queryOne('SELECT * FROM polygons WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!poly) return res.status(404).json({ error: 'Polígono não encontrado' });

  if (!canDeleteMask(username, poly.created_by)) {
    return res.status(403).json({ error: `Este polígono pertence a ${poly.created_by}. Somente o criador ou um membro da equipe pode excluí-lo.` });
  }

  const cell = queryOne('SELECT * FROM grid_cells WHERE id = ?', [poly.grid_cell_id]);
  // team+ podem remover durante QC review mesmo em célula bloqueada por outro.
  if (cell && cell.locked_by && cell.locked_by !== username && !isTeamOrAbove(username)) {
    return res.status(409).json({ error: `Célula bloqueada por ${cell.locked_by}` });
  }

  // Phase 2: soft-delete — keep the row for audit / restore; hide via deleted_at IS NULL filters.
  const deletedAt = new Date().toISOString();
  runSQL('UPDATE polygons SET deleted_at = ?, deleted_by = ? WHERE id = ?', [deletedAt, username, id]);
  const afterSummary = getCellMaskSummary(poly.grid_cell_id);
  io.emit('polygon:deleted', {
    id,
    grid_cell_id: poly.grid_cell_id,
    cell_mask_count: afterSummary.mask_count,
    cell_mask_area_ha: afterSummary.mask_area_ha,
    cell_mapped_by: afterSummary.mapped_by
  });
  logActivity(username, 'polygon_delete', poly.grid_cell_id, id, { soft: true }, null, req);

  if (cell) {
    const remaining = queryAll('SELECT id, geometry FROM polygons WHERE grid_cell_id = ? AND deleted_at IS NULL', [poly.grid_cell_id]);
    if (remaining.length === 0) {
      if (cell.grid_status === 'finished' || cell.grid_status === 'mapping') {
        const cellGeom = JSON.parse(cell.geometry);
        const cellRings = cellGeom.type === 'MultiPolygon'
          ? cellGeom.coordinates.map(p => p[0])
          : [cellGeom.coordinates[0]];
        const allPoints = queryAll('SELECT geometry FROM occurrence_points');
        const hasPoints = allPoints.some(p => {
          const g = JSON.parse(p.geometry);
          return isLngLatInsideCellGeometry(cellGeom, g.coordinates[0], g.coordinates[1]);
        });
        const newStatus = hasPoints ? 'not_yet_finished' : 'no_points';
        const now = new Date().toISOString();
        runSQL('UPDATE grid_cells SET grid_status = ?, finished_by = NULL, worked_by = NULL, updated_at = ? WHERE id = ?',
          [newStatus, now, poly.grid_cell_id]);
        io.emit('cell:statusChanged', {
          cellId: poly.grid_cell_id,
          status: newStatus,
          username,
          finished_by: null,
          worked_by: null,
          mask_count: 0,
          mask_area_ha: 0,
          mapped_by: null
        });
      } else if (cell.grid_status === 'in_use' && cell.finished_by) {
        const now = new Date().toISOString();
        runSQL('UPDATE grid_cells SET finished_by = NULL, updated_at = ? WHERE id = ?', [now, poly.grid_cell_id]);
      }
    }
  }

  persist();
  res.json({ success: true, cell_summary: afterSummary });
});

// ── Restore a soft-deleted polygon (Super Admin) ──

app.post('/api/admin/polygons/:id/restore', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { id } = req.params;
  const poly = queryOne('SELECT * FROM polygons WHERE id = ?', [id]);
  if (!poly) return res.status(404).json({ error: 'Polígono não encontrado.' });
  if (!poly.deleted_at) return res.status(400).json({ error: 'Polígono não está excluído.' });

  runSQL('UPDATE polygons SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL WHERE id = ?', [id]);
  const summary = getCellMaskSummary(poly.grid_cell_id);
  const geometry = JSON.parse(poly.geometry);
  io.emit('polygon:created', {
    id: poly.id,
    grid_cell_id: poly.grid_cell_id,
    geometry,
    created_by: poly.created_by,
    created_at: poly.created_at,
    updated_at: poly.updated_at,
    area_ha: poly.area_ha || 0,
    cell_mask_count: summary.mask_count,
    cell_mask_area_ha: summary.mask_area_ha,
    cell_mapped_by: summary.mapped_by
  });
  logActivity(req.username, 'polygon_restore', poly.grid_cell_id, id, null, null, req);
  persist();
  res.json({ success: true, cell_summary: summary });
});

// ── Phase 6: QC review workflow (Team+) ──
//
// Endpoints below are open to team+ (team, admin, superadmin). The /api/admin/qc/*
// path is kept for backwards compatibility with existing client code; the gate
// is now isTeamOrAbove (was isAdmin), to let core team curate the QC queue.

const QC_STATUSES = new Set(['unreviewed', 'approved', 'flagged', 'rejected']);

// Cells that still have polygons needing review. The list is sorted by the
// volume of pending work so the admin can attack the busiest cells first.
// Used by the "Modo Revisão" picker on the client.
app.get('/api/admin/qc/cells', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Team or admin only' });
  const status = String(req.query.status || 'unreviewed').toLowerCase();
  const filterStatus = QC_STATUSES.has(status) ? status : 'unreviewed';
  // Optional region filter (UF). When omitted, returns cells from every
  // state (used for the "Brasil" overview). The filter is applied via a
  // subquery against grid_cell_states so multi-state cells are caught.
  const stateRaw = req.query.state ? String(req.query.state).toUpperCase() : null;
  const countryRaw = req.query.country ? String(req.query.country).toUpperCase() : null;
  const params = [filterStatus];
  let stateClause = '';
  let scopeOut = null;
  if (countryRaw === 'WORLD' || stateRaw === 'WORLD') {
    scopeOut = 'WORLD';
  } else if (countryRaw === 'BRA' || stateRaw === 'BR') {
    stateClause = " AND COALESCE(gc.country, 'BRA') = 'BRA'";
    scopeOut = 'BRA';
  } else if (countryRaw && /^[A-Z]{3}$/.test(countryRaw)) {
    stateClause = " AND COALESCE(gc.country, 'BRA') = ?";
    params.push(countryRaw);
    scopeOut = countryRaw;
  } else if (stateRaw && /^[A-Z]{3}$/.test(stateRaw)) {
    stateClause = " AND COALESCE(gc.country, 'BRA') = ?";
    params.push(stateRaw);
    scopeOut = stateRaw;
  } else if (stateRaw && /^[A-Z]{2}$/.test(stateRaw)) {
    stateClause = " AND COALESCE(gc.country, 'BRA') = 'BRA' AND p.grid_cell_id IN (SELECT grid_cell_id FROM grid_cell_states WHERE state = ?)";
    params.push(stateRaw);
    scopeOut = stateRaw;
  }
  const rows = queryAll(`
    SELECT p.grid_cell_id AS cell_id,
           gc.grid_id     AS cell_grid_id,
           gc.numpoints   AS cell_points,
           gc.grid_status AS cell_status,
           gc.state       AS cell_state,
           COALESCE(gc.country, 'BRA') AS cell_country,
           COUNT(*)       AS pending_count,
           MIN(p.created_at) AS oldest_at,
           MAX(p.updated_at) AS newest_at
      FROM polygons p
      LEFT JOIN grid_cells gc ON gc.id = p.grid_cell_id
     WHERE p.deleted_at IS NULL
       AND p.qc_status = ?` + stateClause + `
     GROUP BY p.grid_cell_id, gc.grid_id, gc.numpoints, gc.grid_status, gc.state, gc.country
     ORDER BY pending_count DESC, oldest_at ASC
  `, params);
  res.json({ status: filterStatus, state: scopeOut, cells: rows });
});

// Polygons in a cell that match a given QC status. Returns full geometry so
// the client can navigate prev/next without an extra round-trip per item.
app.get('/api/admin/qc/cells/:id/polygons', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Team or admin only' });
  const cellId = Number(req.params.id);
  if (!Number.isFinite(cellId)) return res.status(400).json({ error: 'cell id inválido' });
  const status = String(req.query.status || 'unreviewed').toLowerCase();
  const filterStatus = QC_STATUSES.has(status) ? status : 'unreviewed';
  const polys = queryAll(`
    SELECT id, grid_cell_id, geometry, created_by, created_at, updated_at,
           area_ha, qc_status, qc_by, qc_at, qc_notes
      FROM polygons
     WHERE deleted_at IS NULL
       AND grid_cell_id = ?
       AND qc_status = ?
     ORDER BY created_at ASC, id ASC
  `, [cellId, filterStatus]);
  // Pull creator roles in one shot to avoid N+1.
  const usernames = [...new Set(polys.map(p => p.created_by).filter(Boolean))];
  const roleMap = {};
  if (usernames.length > 0) {
    const ph = usernames.map(() => '?').join(',');
    const userRows = queryAll(`SELECT username, role, tester_mode FROM users WHERE username IN (${ph})`, usernames);
    for (const u of userRows) {
      let r = u.role || 'contributor';
      if (r === 'superadmin') r = 'admin';
      if (r === 'tester') r = u.tester_mode || 'contributor';
      roleMap[u.username] = r;
    }
  }
  res.json({
    cell_id: cellId,
    status: filterStatus,
    polygons: polys.map(p => ({
      id: p.id,
      grid_cell_id: p.grid_cell_id,
      geometry: JSON.parse(p.geometry),
      created_by: p.created_by,
      created_by_role: roleMap[p.created_by] || 'contributor',
      created_at: p.created_at,
      updated_at: p.updated_at,
      area_ha: p.area_ha || 0,
      qc_status: p.qc_status || 'unreviewed',
      qc_by: p.qc_by || null,
      qc_at: p.qc_at || null,
      qc_notes: p.qc_notes || null
    }))
  });
});

// Set the QC status of a polygon. Body: { qc_status, qc_notes? }.
// Broadcasts a `polygon:qc` socket event so other admins viewing the same
// cell see the update in real time.
app.put('/api/admin/qc/polygons/:id', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Team or admin only' });
  const { id } = req.params;
  const newStatus = String((req.body && req.body.qc_status) || '').toLowerCase();
  if (!QC_STATUSES.has(newStatus)) {
    return res.status(400).json({ error: 'qc_status inválido (use unreviewed|approved|flagged|rejected)' });
  }
  const notesRaw = req.body && req.body.qc_notes;
  const notes = notesRaw == null ? null : String(notesRaw).slice(0, 1000);

  const poly = queryOne('SELECT * FROM polygons WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!poly) return res.status(404).json({ error: 'Polígono não encontrado' });

  const now = new Date().toISOString();
  // 'unreviewed' resets the audit trail (e.g. admin re-queues a previously
  // approved polygon to take a second look). Every other transition stamps
  // who made the call and when.
  const qcBy = newStatus === 'unreviewed' ? null : req.username;
  const qcAt = newStatus === 'unreviewed' ? null : now;
  runSQL(
    'UPDATE polygons SET qc_status = ?, qc_by = ?, qc_at = ?, qc_notes = ? WHERE id = ?',
    [newStatus, qcBy, qcAt, notes, id]
  );

  io.emit('polygon:qc', {
    id,
    grid_cell_id: poly.grid_cell_id,
    qc_status: newStatus,
    qc_by: qcBy,
    qc_at: qcAt,
    qc_notes: notes
  });
  logActivity(req.username, 'polygon_qc', poly.grid_cell_id, id, null, JSON.stringify({ status: newStatus, prev: poly.qc_status }), req);
  persist();
  res.json({ success: true, qc_status: newStatus, qc_by: qcBy, qc_at: qcAt, qc_notes: notes });
});

// Lightweight queue summary (counts per status across the whole DB) — used to
// surface a badge / counter in the admin UI without paging through all cells.
app.get('/api/admin/qc/summary', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Team or admin only' });
  const rows = queryAll(`
    SELECT qc_status AS status, COUNT(*) AS count
      FROM polygons
     WHERE deleted_at IS NULL
     GROUP BY qc_status
  `);
  const summary = { unreviewed: 0, approved: 0, flagged: 0, rejected: 0 };
  for (const r of rows) {
    if (summary.hasOwnProperty(r.status)) summary[r.status] = r.count;
  }
  res.json(summary);
});

// ── Import GeoJSON points (Super Admin) ──

// Dedup by lng/lat rounded to 5 decimals (~1.1m); each new point emits point:created for live clients.
app.post('/api/admin/points/import', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  const geojson = req.body;
  if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
    return res.status(400).json({ error: 'GeoJSON inválido. Esperado um FeatureCollection com features.' });
  }

  const features = geojson.features;
  if (features.length === 0) {
    return res.status(400).json({ error: 'Nenhuma feature encontrada no GeoJSON.' });
  }
  if (features.length > 50000) {
    return res.status(400).json({ error: 'Máximo de 50.000 pontos por importação.' });
  }

  const errors = [];
  const validPoints = [];

  for (let i = 0; i < features.length; i++) {
    const f = features[i];
    if (!f || !f.geometry) { errors.push(`Feature ${i + 1}: sem geometry`); continue; }

    let coords;
    if (f.geometry.type === 'Point' && Array.isArray(f.geometry.coordinates)) {
      coords = f.geometry.coordinates;
    } else { errors.push(`Feature ${i + 1}: tipo "${f.geometry.type}" não é Point`); continue; }

    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (isNaN(lng) || isNaN(lat)) { errors.push(`Feature ${i + 1}: coordenadas inválidas`); continue; }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) { errors.push(`Feature ${i + 1}: coordenadas fora do intervalo (lat:${lat}, lng:${lng})`); continue; }

    validPoints.push({ lat, lng });
  }

  if (validPoints.length === 0) {
    return res.status(400).json({ error: 'Nenhum ponto válido encontrado.', details: errors.slice(0, 20) });
  }

  const existingPoints = queryAll('SELECT geometry FROM occurrence_points');
  const existingSet = new Set();
  for (const ep of existingPoints) {
    const g = JSON.parse(ep.geometry);
    const key = `${Number(g.coordinates[0]).toFixed(5)}_${Number(g.coordinates[1]).toFixed(5)}`;
    existingSet.add(key);
  }

  const maxFidRow = queryOne('SELECT MAX(fid) as maxFid FROM occurrence_points');
  let nextFid = (maxFidRow && maxFidRow.maxFid != null) ? maxFidRow.maxFid + 1 : 1;

  let inserted = 0;
  let duplicates = 0;
  const createdPoints = [];
  for (const pt of validPoints) {
    const key = `${pt.lng.toFixed(5)}_${pt.lat.toFixed(5)}`;
    if (existingSet.has(key)) {
      duplicates++;
      continue;
    }
    existingSet.add(key);
    const geometry = { type: 'Point', coordinates: [pt.lng, pt.lat] };
    runSQL(
      'INSERT INTO occurrence_points (fid, geometry, not_valid, layer, status, added_by, added_by_role, added_at) VALUES (?, ?, 0, ?, 0, ?, ?, ?)',
      [nextFid, JSON.stringify(geometry), 'crowdmapping', req.username, 'superadmin', new Date().toISOString()]
    );
    const row = queryOne('SELECT id FROM occurrence_points WHERE fid = ?', [nextFid]);
    createdPoints.push({ id: row.id, fid: nextFid, not_valid: 0, status: 0, layer: 'crowdmapping', geometry });
    nextFid++;
    inserted++;
  }

  persist();
  logActivity(req.username, 'import_points', null, null, { count: inserted, duplicates, errors: errors.length }, null, req);

  for (const p of createdPoints) {
    io.emit('point:created', p);
  }

  res.json({
    success: true,
    imported: inserted,
    duplicates,
    skipped: errors.length,
    details: errors.length > 0 ? errors.slice(0, 20) : undefined
  });
});

// ── Deduplicate points (Super Admin) ──

// In-memory backup of deleted duplicates for undo within the same server session
let _dedupUndoBackup = null;

app.get('/api/admin/points/duplicates/preview', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  const points = queryAll('SELECT id, fid, geometry, layer, status FROM occurrence_points ORDER BY id ASC');
  const seen = new Map();
  const duplicates = [];

  for (const p of points) {
    const g = JSON.parse(p.geometry);
    const key = `${Number(g.coordinates[0]).toFixed(5)}_${Number(g.coordinates[1]).toFixed(5)}`;
    if (seen.has(key)) {
      duplicates.push({ id: p.id, fid: p.fid, layer: p.layer, lat: g.coordinates[1], lng: g.coordinates[0], kept_id: seen.get(key) });
    } else {
      seen.set(key, p.id);
    }
  }

  res.json({ total_points: points.length, duplicate_count: duplicates.length, duplicates: duplicates.slice(0, 100) });
});

app.post('/api/admin/points/duplicates/remove', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  const points = queryAll('SELECT id, fid, geometry, layer, status, not_valid FROM occurrence_points ORDER BY id ASC');
  const seen = new Map();
  const toDelete = [];

  for (const p of points) {
    const g = JSON.parse(p.geometry);
    const key = `${Number(g.coordinates[0]).toFixed(5)}_${Number(g.coordinates[1]).toFixed(5)}`;
    if (seen.has(key)) {
      toDelete.push({ id: p.id, fid: p.fid, geometry: p.geometry, layer: p.layer, status: p.status, not_valid: p.not_valid });
    } else {
      seen.set(key, p.id);
    }
  }

  if (toDelete.length === 0) {
    return res.json({ success: true, removed: 0 });
  }

  _dedupUndoBackup = { timestamp: new Date().toISOString(), username: req.username, points: toDelete };

  const ids = toDelete.map(d => d.id);
  const placeholders = ids.map(() => '?').join(',');
  runSQL(`DELETE FROM occurrence_points WHERE id IN (${placeholders})`, ids);
  persist();

  logActivity(req.username, 'dedup_points', null, null, { removed: toDelete.length }, null, req);

  for (const d of toDelete) {
    io.emit('point:deleted', { id: d.id });
  }

  res.json({ success: true, removed: toDelete.length });
});

app.post('/api/admin/points/duplicates/undo', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  if (!_dedupUndoBackup || !_dedupUndoBackup.points || _dedupUndoBackup.points.length === 0) {
    return res.status(400).json({ error: 'Nenhuma deduplicação para desfazer' });
  }

  let restored = 0;
  for (const p of _dedupUndoBackup.points) {
    runSQL(
      'INSERT INTO occurrence_points (fid, geometry, not_valid, layer, status) VALUES (?, ?, ?, ?, ?)',
      [p.fid, p.geometry, p.not_valid || 0, p.layer || 'crowdmapping', p.status || 0]
    );
    const row = queryOne('SELECT id FROM occurrence_points WHERE fid = ?', [p.fid]);
    if (row) {
      io.emit('point:created', { id: row.id, fid: p.fid, not_valid: p.not_valid || 0, status: p.status || 0, layer: p.layer || 'crowdmapping', geometry: JSON.parse(p.geometry) });
    }
    restored++;
  }

  persist();
  logActivity(req.username, 'dedup_undo', null, null, { restored }, null, req);

  const backup = _dedupUndoBackup;
  _dedupUndoBackup = null;
  res.json({ success: true, restored, original_timestamp: backup.timestamp });
});

// ── Cleanup contributor points covered by polygons ──

let _coveredUndoBackup = null;

function _findCoveredContributorPoints() {
  const collabPoints = queryAll(
    "SELECT id, fid, geometry, layer, status, not_valid, added_by, added_by_role, added_at FROM occurrence_points WHERE added_by_role = 'contributor' AND layer = 'crowdmapping' ORDER BY id ASC"
  );
  const polys = queryAll('SELECT id, geometry FROM polygons WHERE deleted_at IS NULL');
  const parsedPolys = polys.map(p => ({ id: p.id, geom: JSON.parse(p.geometry) }));

  const covered = [];
  for (const pt of collabPoints) {
    const g = JSON.parse(pt.geometry);
    const [lng, lat] = g.coordinates;
    const inside = parsedPolys.some(poly => {
      const coords = poly.geom.coordinates;
      if (!pointInPolygon([lng, lat], coords[0])) return false;
      for (let i = 1; i < coords.length; i++) {
        if (pointInPolygon([lng, lat], coords[i])) return false;
      }
      return true;
    });
    if (inside) covered.push(pt);
  }
  return { covered, totalChecked: collabPoints.length, totalPolys: polys.length };
}

app.get('/api/admin/points/covered/preview', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { covered, totalChecked, totalPolys } = _findCoveredContributorPoints();
  const sample = covered.slice(0, 20).map(p => {
    const g = JSON.parse(p.geometry);
    return { id: p.id, fid: p.fid, lat: g.coordinates[1], lng: g.coordinates[0], added_by: p.added_by };
  });
  res.json({ covered_count: covered.length, total_checked: totalChecked, total_polys: totalPolys, sample });
});

app.post('/api/admin/points/covered/remove', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });
  const { covered } = _findCoveredContributorPoints();

  if (covered.length === 0) {
    return res.json({ success: true, removed: 0 });
  }

  _coveredUndoBackup = { timestamp: new Date().toISOString(), username: req.username, points: covered };

  const now = new Date().toISOString();
  for (const p of covered) {
    runSQL(
      `INSERT INTO point_deletions (original_point_id, fid, geometry, layer, status, added_by, added_by_role, added_at, deleted_by, deleted_by_role, deleted_at, grid_cell_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.id, p.fid, p.geometry, p.layer, p.status, p.added_by, p.added_by_role, p.added_at, req.username, 'superadmin', now, null]
    );
  }

  const ids = covered.map(d => d.id);
  const placeholders = ids.map(() => '?').join(',');
  runSQL(`DELETE FROM occurrence_points WHERE id IN (${placeholders})`, ids);
  persist();

  logActivity(req.username, 'cleanup_covered_points', null, null, { removed: covered.length }, null, req);

  for (const d of covered) {
    io.emit('point:deleted', { id: d.id });
  }

  res.json({ success: true, removed: covered.length });
});

app.post('/api/admin/points/covered/undo', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  if (!_coveredUndoBackup || !_coveredUndoBackup.points || _coveredUndoBackup.points.length === 0) {
    return res.status(400).json({ error: 'Nenhuma limpeza para desfazer' });
  }

  let restored = 0;
  for (const p of _coveredUndoBackup.points) {
    runSQL(
      'INSERT INTO occurrence_points (fid, geometry, not_valid, layer, status, added_by, added_by_role, added_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [p.fid, p.geometry, p.not_valid || 0, p.layer || 'crowdmapping', p.status || 0, p.added_by, p.added_by_role, p.added_at]
    );
    const row = queryOne('SELECT id FROM occurrence_points WHERE fid = ?', [p.fid]);
    if (row) {
      io.emit('point:created', { id: row.id, fid: p.fid, not_valid: p.not_valid || 0, status: p.status || 0, layer: p.layer || 'crowdmapping', geometry: JSON.parse(p.geometry) });
    }
    restored++;
  }

  persist();
  logActivity(req.username, 'cleanup_covered_undo', null, null, { restored }, null, req);

  const backup = _coveredUndoBackup;
  _coveredUndoBackup = null;
  res.json({ success: true, restored, original_timestamp: backup.timestamp });
});

// ── Occurrence points ──

app.get('/api/points', (req, res) => {
  const points = queryAll('SELECT * FROM occurrence_points');
  const features = points.map(p => ({
    type: 'Feature',
    properties: { id: p.id, fid: p.fid, not_valid: p.status || 0, status: p.status || 0, layer: p.layer || 'crowdmapping', added_by: p.added_by || null, added_by_role: p.added_by_role || null, added_at: p.added_at || null },
    geometry: JSON.parse(p.geometry)
  }));
  res.json({ type: 'FeatureCollection', features });
});

app.post('/api/points', requireAuth, requireVerified, (req, res) => {
  const { lat, lng } = req.body;
  const username = req.username;

  if (lat == null || lng == null) {
    return res.status(400).json({ error: 'lat e lng obrigatórios' });
  }
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
    return res.status(400).json({ error: 'lat e lng inválidos' });
  }

  const lockedCell = queryOne('SELECT id, geometry FROM grid_cells WHERE locked_by = ? LIMIT 1', [username]);
  if (lockedCell) {
    try {
      const cellGeom = JSON.parse(lockedCell.geometry);
      if (!isLngLatInsideCellGeometry(cellGeom, nLng, nLat)) {
        return res.status(400).json({ error: 'Ponto fora da célula em edição' });
      }
    } catch (e) {
      return res.status(500).json({ error: 'Erro ao validar célula' });
    }
  }

  const geometry = { type: 'Point', coordinates: [nLng, nLat] };
  const pointStatus = req.body.status != null ? req.body.status : (req.body.not_valid != null ? (req.body.not_valid ? 1 : 0) : 0);
  const pointLayer = req.body.layer || 'crowdmapping';

  const maxFid = queryOne('SELECT MAX(fid) as maxFid FROM occurrence_points');
  const newFid = (maxFid && maxFid.maxFid != null) ? maxFid.maxFid + 1 : 1;
  const addedByRole = getEffectiveRole(username);
  const addedAt = new Date().toISOString();

  runSQL(
    'INSERT INTO occurrence_points (fid, geometry, not_valid, layer, status, added_by, added_by_role, added_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [newFid, JSON.stringify(geometry), pointStatus, pointLayer, pointStatus, username, addedByRole, addedAt]
  );

  const inserted = queryOne('SELECT * FROM occurrence_points WHERE fid = ?', [newFid]);

  const gridCell = findGridForPoint(nLng, nLat);
  let gridStatusChanged = null;
  if (gridCell) {
    const now = new Date().toISOString();
    if (gridCell.grid_status === 'no_points') {
      runSQL('UPDATE grid_cells SET grid_status = ?, numpoints = COALESCE(numpoints, 0) + 1, updated_at = ? WHERE id = ?',
        ['not_yet_finished', now, gridCell.id]);
      gridStatusChanged = { cellId: gridCell.id, status: 'not_yet_finished' };
      io.emit('cell:statusChanged', { cellId: gridCell.id, status: 'not_yet_finished', username });
    } else {
      runSQL('UPDATE grid_cells SET numpoints = COALESCE(numpoints, 0) + 1, updated_at = ? WHERE id = ?', [now, gridCell.id]);
    }
  }

  const pointData = {
    id: inserted.id,
    fid: newFid,
    not_valid: pointStatus,
    status: pointStatus,
    layer: pointLayer,
    geometry,
    grid_cell_id: gridCell ? gridCell.id : null,
    added_by: username,
    added_by_role: addedByRole,
    added_at: addedAt
  };

  io.emit('point:created', pointData);
  logActivity(username, 'point_create', gridCell ? gridCell.id : null, String(inserted.id), { fid: newFid, lat, lng, layer: pointLayer }, null, req);
  persist();
  res.json(pointData);
});

app.delete('/api/points/:id', requireAuth, requireVerified, (req, res) => {
  const { id } = req.params;
  const username = req.username;

  const point = queryOne('SELECT * FROM occurrence_points WHERE id = ?', [Number(id)]);
  if (!point) return res.status(404).json({ error: 'Ponto não encontrado' });

  if (!isTeamOrAbove(username) && point.added_by !== username) {
    return res.status(403).json({ error: 'Você só pode excluir pontos que você mesmo adicionou' });
  }

  const ptGeom = JSON.parse(point.geometry);
  const [ptLng, ptLat] = ptGeom.coordinates;
  const gridCell = findGridForPoint(ptLng, ptLat);
  const deletedByRole = getEffectiveRole(username);

  runSQL(
    `INSERT INTO point_deletions (original_point_id, fid, geometry, layer, status, added_by, added_by_role, added_at, deleted_by, deleted_by_role, deleted_at, grid_cell_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [Number(id), point.fid, point.geometry, point.layer, point.status, point.added_by, point.added_by_role, point.added_at,
     username, deletedByRole, new Date().toISOString(), gridCell ? gridCell.id : null]
  );

  runSQL('DELETE FROM occurrence_points WHERE id = ?', [Number(id)]);

  let gridStatusChanged = null;
  if (gridCell) {
    const cellGeom = JSON.parse(gridCell.geometry);
    const remaining = queryAll('SELECT * FROM occurrence_points');
    const pointsInCell = remaining.filter(p => {
      const g = JSON.parse(p.geometry);
      return isLngLatInsideCellGeometry(cellGeom, g.coordinates[0], g.coordinates[1]);
    });
    const now = new Date().toISOString();
    if (pointsInCell.length === 0 && gridCell.grid_status !== 'no_points') {
      runSQL('UPDATE grid_cells SET grid_status = ?, numpoints = 0, updated_at = ? WHERE id = ?',
        ['no_points', now, gridCell.id]);
      gridStatusChanged = { cellId: gridCell.id, status: 'no_points' };
      io.emit('cell:statusChanged', { cellId: gridCell.id, status: 'no_points', username });
    } else {
      runSQL('UPDATE grid_cells SET numpoints = ?, updated_at = ? WHERE id = ?', [pointsInCell.length, now, gridCell.id]);
    }
  }

  io.emit('point:deleted', { id: Number(id) });
  logActivity(username, 'point_delete', gridCell ? gridCell.id : null, String(id), { fid: point.fid, layer: point.layer }, null, req);
  persist();
  res.json({ success: true, gridStatusChanged });
});

app.get('/api/admin/point-deletions', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) return res.status(403).json({ error: 'Team+ only' });
  const limit = Math.min(Number(req.query.limit) || 200, 1000);
  const rows = queryAll('SELECT * FROM point_deletions ORDER BY deleted_at DESC LIMIT ?', [limit]);
  res.json(rows);
});

app.put('/api/points/:id/validity', requireAuth, requireVerified, (req, res) => {
  if (!isTeamOrAbove(req.username)) {
    return res.status(403).json({ error: 'Apenas membros e administradores podem alterar a validade de pontos' });
  }
  const { id } = req.params;
  const point = queryOne('SELECT * FROM occurrence_points WHERE id = ?', [Number(id)]);
  if (!point) return res.status(404).json({ error: 'Ponto não encontrado' });

  const currentStatus = point.status || 0;
  // Validity: 0=valid, 1=invalid, 2=uncertain; single field advances mod 3 (mirrored to not_valid).
  const newStatus = (currentStatus + 1) % 3;
  runSQL('UPDATE occurrence_points SET status = ?, not_valid = ? WHERE id = ?', [newStatus, newStatus, Number(id)]);

  io.emit('point:validityChanged', { id: Number(id), not_valid: newStatus, status: newStatus });
  logActivity(req.username, 'point_status_change', null, String(id), { from: currentStatus, to: newStatus }, null, req);
  persist();
  res.json({ id: Number(id), not_valid: newStatus, status: newStatus });
});

// ── Export ──

app.get('/api/export/geojson', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) {
    return res.status(403).json({ error: 'Exportação de máscaras disponível a partir do segundo semestre de 2026' });
  }
  const polys = queryAll('SELECT * FROM polygons WHERE deleted_at IS NULL');
  const fc = {
    type: 'FeatureCollection',
    features: polys.map(p => ({
      type: 'Feature',
      // feature.id helps QGIS / GDAL keep the UUID when round-tripping edits
      id: p.id,
      properties: {
        id: p.id,
        grid_cell_id: p.grid_cell_id,
        created_by: p.created_by,
        created_at: p.created_at,
        area_ha: p.area_ha || 0,
        upload_corrected_at: p.upload_corrected_at || null,
        upload_corrected_by: p.upload_corrected_by || null
      },
      geometry: JSON.parse(p.geometry)
    }))
  };
  logActivity(req.username, 'export_masks', null, null, { count: fc.features.length }, null, req);
  res.setHeader('Content-Disposition', 'attachment; filename="leucena_polygons.geojson"');
  res.setHeader('Content-Type', 'application/geo+json');
  res.json(fc);
});

// ── Reimport edited polygons from QGIS (superadmin only) ──
// Match by UUID (feature.id or properties.id). Recalculate area_ha for both the
// live platform geometry and the uploaded GeoJSON; update only when the two
// areas differ at 6 decimal places. Never creates or deletes polygons.
function _featurePolygonId(f) {
  if (!f) return null;
  if (f.id != null && String(f.id).trim() !== '') return String(f.id).trim();
  const props = f.properties || {};
  for (const key of ['id', 'ID', 'Id']) {
    if (props[key] != null && String(props[key]).trim() !== '') return String(props[key]).trim();
  }
  return null;
}

function _coerceImportPolygonGeometry(geom) {
  if (!geom || typeof geom !== 'object') return null;
  if (geom.type === 'Polygon') return geom;
  // QGIS sometimes saves a single-part MultiPolygon; unwrap when safe.
  if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates) && geom.coordinates.length === 1) {
    return { type: 'Polygon', coordinates: geom.coordinates[0] };
  }
  return null;
}

function _roundHa6(ha) {
  return Number(Number(ha || 0).toFixed(6));
}

app.post('/api/admin/polygons/import', requireAuth, (req, res) => {
  if (!isSuperAdmin(req.username)) return res.status(403).json({ error: 'Super Admin only' });

  const body = req.body || {};
  const dryRun = !!(body.dry_run || body.dryRun || req.query.dry_run === '1');
  const geojson = (body.type === 'FeatureCollection') ? body
    : (body.geojson && body.geojson.type === 'FeatureCollection') ? body.geojson
    : null;

  if (!geojson || !Array.isArray(geojson.features)) {
    return res.status(400).json({ error: 'GeoJSON inválido. Esperado um FeatureCollection com features (e properties.id).' });
  }
  if (geojson.features.length === 0) {
    return res.status(400).json({ error: 'Nenhuma feature encontrada no GeoJSON.' });
  }
  if (geojson.features.length > 50000) {
    return res.status(400).json({ error: 'Máximo de 50.000 polígonos por importação.' });
  }

  let updated = 0;
  let unchanged = 0;
  let notFound = 0;
  let skippedNoId = 0;
  const errors = [];
  const updatedIds = [];

  for (let i = 0; i < geojson.features.length; i++) {
    const f = geojson.features[i];
    const polyId = _featurePolygonId(f);
    if (!polyId) {
      skippedNoId++;
      if (errors.length < 40) errors.push(`Feature ${i + 1}: sem id (feature.id ou properties.id)`);
      continue;
    }

    const rawGeom = _coerceImportPolygonGeometry(f.geometry);
    if (!rawGeom) {
      if (errors.length < 40) {
        const t = f.geometry && f.geometry.type;
        errors.push(`${polyId}: geometria inválida${t ? ` (tipo "${t}")` : ''} — esperado Polygon`);
      }
      continue;
    }

    const row = queryOne('SELECT id, geometry, grid_cell_id FROM polygons WHERE id = ? AND deleted_at IS NULL', [polyId]);
    if (!row) {
      notFound++;
      if (errors.length < 40) errors.push(`${polyId}: não encontrado na plataforma`);
      continue;
    }

    let platformGeom;
    try {
      platformGeom = typeof row.geometry === 'string' ? JSON.parse(row.geometry) : row.geometry;
    } catch (e) {
      if (errors.length < 40) errors.push(`${polyId}: geometria atual no banco é inválida`);
      continue;
    }

    // Same formula used by PUT /api/polygons (geometry-validate), not the legacy
    // server.js helper — so QGIS round-trips compare apples to apples.
    const platformAreaHa = computePolygonAreaHa(platformGeom);
    const validResult = validatePolygonGeometry(rawGeom);
    if (!validResult.ok) {
      if (errors.length < 40) errors.push(`${polyId}: ${validResult.error}`);
      continue;
    }

    const uploadAreaHa = validResult.area_ha;
    if (_roundHa6(platformAreaHa) === _roundHa6(uploadAreaHa)) {
      unchanged++;
      continue;
    }

    const areaHaStored = Math.round(uploadAreaHa * 100000) / 100000;
    const now = new Date().toISOString();
    if (!dryRun) {
      // Only geometry/area (+ correction stamp). created_by, qc_*, grid_cell_id stay as-is.
      runSQL(
        `UPDATE polygons
            SET geometry = ?, updated_at = ?, area_ha = ?,
                upload_corrected_at = ?, upload_corrected_by = ?
          WHERE id = ?`,
        [JSON.stringify(validResult.geometry), now, areaHaStored, now, req.username, polyId]
      );
      io.emit('polygon:updated', {
        id: polyId,
        geometry: validResult.geometry,
        updated_at: now,
        area_ha: areaHaStored,
        upload_corrected_at: now,
        upload_corrected_by: req.username
      });
    }
    updated++;
    if (updatedIds.length < 200) {
      updatedIds.push({
        id: polyId,
        platform_area_ha: _roundHa6(platformAreaHa),
        upload_area_ha: _roundHa6(uploadAreaHa)
      });
    }
  }

  if (!dryRun && updated > 0) {
    try { persist(); } catch (e) { /* best-effort */ }
  }

  logActivity(req.username, dryRun ? 'import_polygons_dry_run' : 'import_polygons', null, null, {
    total: geojson.features.length,
    updated,
    unchanged,
    notFound,
    skippedNoId,
    errors: errors.length
  }, null, req);

  res.json({
    success: true,
    dry_run: dryRun,
    total: geojson.features.length,
    updated,
    unchanged,
    not_found: notFound,
    skipped_no_id: skippedNoId,
    error_count: errors.length,
    details: errors.length ? errors : undefined,
    changed_sample: updatedIds.length ? updatedIds : undefined
  });
});

app.get('/api/export/grid-status', (req, res) => {
  const cells = queryAll('SELECT * FROM grid_cells');
  const stRows = queryAll('SELECT grid_cell_id, state FROM grid_cell_states');
  const stMap = {};
  for (const r of stRows) {
    if (!stMap[r.grid_cell_id]) stMap[r.grid_cell_id] = [];
    stMap[r.grid_cell_id].push(r.state);
  }
  const fc = {
    type: 'FeatureCollection',
    features: cells.map(c => ({
      type: 'Feature',
      properties: {
        id: c.id,
        fid: c.fid,
        grid_id: c.grid_id || String(c.fid),
        country: c.country || 'BRA',
        grid_status: c.grid_status,
        numpoints: c.numpoints || 0,
        worked_by: c.worked_by || null,
        finished_by: c.finished_by || null,
        states: stMap[c.id] || [],
        updated_at: c.updated_at
      },
      geometry: JSON.parse(c.geometry)
    }))
  };
  const uname = getUsernameFromToken(req);
  if (uname) logActivity(uname, 'export_grid', null, null, { count: fc.features.length }, null, req);
  res.setHeader('Content-Disposition', 'attachment; filename="grid_status.geojson"');
  res.setHeader('Content-Type', 'application/geo+json');
  res.json(fc);
});

app.get('/api/export/points', requireAuth, (req, res) => {
  if (!isTeamOrAbove(req.username)) {
    return res.status(403).json({ error: 'Exportação de pontos disponível a partir do segundo semestre de 2026' });
  }
  const points = queryAll('SELECT * FROM occurrence_points');
  const fc = {
    type: 'FeatureCollection',
    features: points.map(p => ({
      type: 'Feature',
      properties: { id: p.id, fid: p.fid, status: p.status || 0, layer: p.layer || 'crowdmapping' },
      geometry: JSON.parse(p.geometry)
    }))
  };
  logActivity(req.username, 'export_points', null, null, { count: fc.features.length }, null, req);
  res.setHeader('Content-Disposition', 'attachment; filename="leucena_points.geojson"');
  res.setHeader('Content-Type', 'application/geo+json');
  res.json(fc);
});

// ── Connected users ──

app.get('/api/users', (req, res) => {
  res.json(getUniqueUsers());
});

// ── Phase 5: client-side error reporter ──
// Lightweight endpoint for window.onerror / unhandledrejection from the browser.
// We log + forward to Sentry (if enabled) but never let bad payloads crash the server.
app.post('/api/log/client-error', rateLimit('client-error', 30, 60000), (req, res) => {
  try {
    const b = req.body || {};
    const msg = String(b.message || 'client error').slice(0, 500);
    const err = new Error(msg);
    err.name = 'ClientError';
    monitoring.captureException(err, {
      kind: 'client',
      url: String(b.url || '').slice(0, 500),
      stack: String(b.stack || '').slice(0, 4000),
      ua: String(req.headers['user-agent'] || '').slice(0, 200),
      buildId: String(b.buildId || '').slice(0, 50),
      username: req.username || null
    });
    res.status(204).end();
  } catch (_) {
    res.status(204).end();
  }
});

// ── Phase 5: Sentry / monitoring error handler (must come AFTER routes) ──
app.use(monitoring.expressErrorHandler());
app.use((err, req, res, _next) => {
  console.error('[express] unhandled error:', err && err.stack || err);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

// ── Socket.IO ──

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (token) {
    const session = sessions.get(token);
    if (session) {
      const uname = typeof session === 'string' ? session : session.username;
      if (typeof session !== 'string' && session.expiresAt && Date.now() > session.expiresAt) {
        return next(new Error('SESSION_EXPIRED'));
      }
      socket.username = uname;
    }
  }
  next();
});

// Build a fake `req`-like object from a socket so we can reuse the same
// device-context extractor as the HTTP routes. Socket.IO exposes the original
// upgrade request at `socket.handshake` (with `headers` and `address`), so we
// don't need a separate parser path.
function _socketReqLike(socket) {
  if (!socket || !socket.handshake) return null;
  return {
    headers: socket.handshake.headers || {},
    ip: socket.handshake.address || null,
    connection: { remoteAddress: socket.handshake.address || null }
  };
}

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.emit('app:buildId', BUILD_ID);
  socket.emit('users:updated', getUniqueUsers());

  socket.on('user:join', (data) => {
    const joinUsername = socket.username || data.username;
    const dbRow = queryOne('SELECT last_location_state FROM users WHERE username = ?', [joinUsername]);
    connectedUsers.set(socket.id, {
      username: joinUsername,
      editingCell: null,
      locationState: (dbRow && dbRow.last_location_state) || null,
      joinedAt: new Date().toISOString()
    });
    runSQL('UPDATE users SET last_active = ? WHERE username = ?', [new Date().toISOString(), joinUsername]);
    // Logged here — gives us a "session start" event with full UA, which is
    // the canonical "what device did this user join from?" datapoint that the
    // user asked for.
    logActivity(joinUsername, 'session_join', null, null, { socket_id: socket.id }, null, _socketReqLike(socket));
    io.emit('users:updated', getUniqueUsers());
    console.log(`User joined: ${joinUsername}`);
  });

  socket.on('user:editingCell', (data) => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      user.editingCell = data.cellId;
      io.emit('users:updated', getUniqueUsers());
    }
  });

  socket.on('user:activity', (data) => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      const validActivities = ['drawing_polygon', 'adding_points', 'deleting_points', 'editing', 'idle'];
      user.activity = (data.activity && validActivities.includes(data.activity)) ? data.activity : null;
      io.emit('users:updated', getUniqueUsers());
    }
  });

  socket.on('user:locationState', (data) => {
    const user = connectedUsers.get(socket.id);
    if (user && data.state && typeof data.state === 'string') {
      const cleanState = data.state.replace(/[^a-zA-Z0-9\- ]/g, '').substring(0, 10);
      user.locationState = cleanState;
      runSQL('UPDATE users SET last_location_state = ? WHERE username = ?', [cleanState, user.username]);
      io.emit('users:updated', getUniqueUsers());
    }
  });

  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      logActivity(user.username, 'disconnect', null, null, { socket_id: socket.id }, null, _socketReqLike(socket));
      const isLastSocket = !userHasOtherSockets(socket.id, user.username);

      if (isLastSocket) {
      const now = new Date().toISOString();
        const locked = queryAll('SELECT id, geometry, grid_id, fid FROM grid_cells WHERE locked_by = ?', [user.username]);
      for (const cell of locked) {
          const newStatus = determineCellStatusOnUnlock(cell.id, cell.geometry);
        runSQL('UPDATE grid_cells SET locked_by = NULL, locked_at = NULL, grid_status = ?, updated_at = ? WHERE id = ?',
          [newStatus, now, cell.id]);
        io.emit('cell:unlocked', { cellId: cell.id, previousUser: user.username, cellName: cell.grid_id || String(cell.fid) });
        io.emit('cell:statusChanged', { cellId: cell.id, status: newStatus, username: user.username });
        logActivity(user.username, 'cell_unlock_disconnect', cell.id, null, { newStatus }, null, _socketReqLike(socket));
      }
      if (locked.length > 0) persist();
      }

      const sessionMs = Date.now() - new Date(user.joinedAt).getTime();
      if (sessionMs > 0 && sessionMs < 86400000) {
        runSQL('UPDATE users SET total_time_ms = COALESCE(total_time_ms, 0) + ?, last_active = ? WHERE username = ?', [sessionMs, new Date().toISOString(), user.username]);
      }

      connectedUsers.delete(socket.id);
      io.emit('users:updated', getUniqueUsers());
      console.log(`User disconnected: ${user.username}${isLastSocket ? ' (last tab)' : ' (other tabs remain)'}`);
    }
  });
});

// ── Start ──

const PORT = process.env.PORT || 3000;

async function start() {
  await initDB();
  _hydrateSessionsFromDisk();
  feiraRestoreSessions();

  // Startup backfill: legacy polygons missing area_ha get polygonAreaHa() before API traffic relies on it.
  const emptyArea = queryAll('SELECT id, geometry FROM polygons WHERE deleted_at IS NULL AND (area_ha IS NULL OR area_ha = 0)');
  if (emptyArea.length > 0) {
    for (const p of emptyArea) {
      try {
        const ha = polygonAreaHa(JSON.parse(p.geometry));
        runSQL('UPDATE polygons SET area_ha = ? WHERE id = ?', [Math.round(ha * 100000) / 100000, p.id]);
      } catch (e) {}
    }
    persist();
    console.log(`  Backfilled area_ha for ${emptyArea.length} polygons`);
  }

  // Backfill welcome inbox messages for existing users who don't have one yet
  const usersWithoutWelcome = queryAll(
    `SELECT username FROM users
     WHERE is_active = 1 AND username != 'deleted'
     AND username NOT IN (SELECT target FROM messages WHERE subject LIKE '%Bem-vindo%leucaena%')`
  );
  if (usersWithoutWelcome.length > 0) {
    for (const u of usersWithoutWelcome) {
      sendWelcomeInboxMessage(u.username);
    }
    persist();
    console.log(`  Backfilled welcome inbox messages for ${usersWithoutWelcome.length} users`);
  }

  purgeExpiredUnverifiedUsers();
  setInterval(purgeExpiredUnverifiedUsers, 24 * 60 * 60 * 1000);

  // Email batch queue: drain on boot, then every EMAIL_QUEUE_TICK_MS so a long
  // overnight gap between sends always picks up the new day's budget quickly.
  drainMessageQueueDueToday().catch(err => console.error('initial queue drain error:', err));
  setInterval(() => {
    drainMessageQueueDueToday().catch(err => console.error('queue drain error:', err));
  }, EMAIL_QUEUE_TICK_MS);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  Leucena Mapping Platform running at:`);
    console.log(`  Local:   http://localhost:${PORT}`);
    const nets = require('os').networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`  Network: http://${net.address}:${PORT}`);
        }
      }
    }
    console.log();
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
