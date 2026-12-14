#!/usr/bin/env node
// Creates a Firebase login for every student in the Class Tracker's classes.csv.
//   node make_accounts.js <tracker folder>            new students only
//   node make_accounts.js <tracker folder> --reset 12adv-07,12adv-09   new password for those ids
// The login is the student ID (e.g. 12ADV-07) + a password set here. No real emails are used.
// Passwords are written to private/passwords-<date>.csv (git-ignored) for printing slips.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { admin, readCSV, emailOf, activeStudents } = require('./lib');
const args = process.argv.slice(2), dir = args[0];
if (!dir) { console.error('Usage: node make_accounts.js <tracker folder> [--reset id,id]'); process.exit(1); }
const ri = args.indexOf('--reset'), reset = new Set(ri > -1 ? (args[ri + 1] || '').toLowerCase().split(',').filter(Boolean) : []);
const WORDS = 'abcdefghjkmnpqrstuvwxyz23456789';
const pw = () => Array.from(crypto.randomBytes(8), b => WORDS[b % WORDS.length]).join('').replace(/(.{4})/, '$1-');
(async () => {
  const a = admin(), auth = a.auth();
  const students = activeStudents(readCSV(dir, 'classes.csv'));
  const out = [['id', 'last', 'first', 'class', 'password']];
  let made = 0, kept = 0;
  for (const s of students) {
    const email = emailOf(s.id), claims = { studentId: s.id, classes: [s.class] };
    let u = null;
    try { u = await auth.getUserByEmail(email) } catch (e) { if (e.code !== 'auth/user-not-found') throw e }
    if (!u) { const p = pw(); await auth.createUser({ email, password: p, displayName: s.id }).then(async n => { await auth.setCustomUserClaims(n.uid, claims) }); out.push([s.id, s.last, s.first, s.class, p]); made++ }
    else if (reset.has(s.id.toLowerCase())) { const p = pw(); await auth.updateUser(u.uid, { password: p }); await auth.setCustomUserClaims(u.uid, claims); out.push([s.id, s.last, s.first, s.class, p]); made++ }
    else { await auth.setCustomUserClaims(u.uid, claims); kept++ } // keeps class membership current
  }
  if (out.length > 1) {
    const pd = path.join(__dirname, 'private'); fs.mkdirSync(pd, { recursive: true });
    const f = path.join(pd, 'passwords-' + new Date().toISOString().slice(0, 10) + '.csv');
    fs.writeFileSync(f, out.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n') + '\n');
    console.log('Passwords written to ' + f + ' (print slips from this, then keep it private).');
  }
  console.log(made + ' account(s) created or reset, ' + kept + ' existing kept.');
})().catch(e => { console.error(e.message || e); process.exit(1) });
