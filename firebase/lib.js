// Shared helpers for the scripts in this folder. Run them on your own computer, never commit keys.
const fs = require('fs'), path = require('path');
const KEY = path.join(__dirname, 'private', 'service-account.json');
const DOMAIN = 'dorey.local';
function admin() {
  if (!fs.existsSync(KEY)) { console.error('Missing ' + KEY + '\nSave your Firebase service account key there (Project settings > Service accounts > Generate new private key).'); process.exit(1); }
  const a = require('firebase-admin');
  if (!a.apps.length) a.initializeApp({ credential: a.credential.cert(require(KEY)) });
  return a;
}
function parseCSV(text) {
  text = text.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = [] }
    else f += c }
  if (f !== '' || row.length) { row.push(f); rows.push(row) }
  if (!rows.length) return [];
  const head = rows[0].map(h => h.trim().toLowerCase());
  return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
const readCSV = (dir, name) => { const p = path.join(dir, name); return fs.existsSync(p) ? parseCSV(fs.readFileSync(p, 'utf8')) : []; };
const emailOf = id => id.toLowerCase() + '@' + DOMAIN;
const activeStudents = classes => classes.filter(r => r.id && r.class && !r.left);
module.exports = { admin, readCSV, emailOf, activeStudents, DOMAIN, KEY };
