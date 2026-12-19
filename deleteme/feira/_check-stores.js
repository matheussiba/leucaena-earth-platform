const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

(async () => {
  const SQL = await initSqlJs();
  const file = path.join(__dirname, '..', '..', 'data', 'leucaena-earth.db');
  const db = new SQL.Database(fs.readFileSync(file));
  const row = db.exec("SELECT value FROM feira_store WHERE key = 'stores'");
  const stores = row[0] ? JSON.parse(row[0].values[0][0]) : [];
  console.log(JSON.stringify((Array.isArray(stores) ? stores : []).map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    producer: s.producer ? s.producer.username : null,
  })), null, 2));
  db.close();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
