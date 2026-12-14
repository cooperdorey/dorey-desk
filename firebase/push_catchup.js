#!/usr/bin/env node
// Sends each student's owed (missed) lessons to Firebase, from the Class Tracker's own files.
//   node push_catchup.js <tracker folder> [--dry]
// Same rule as the tracker's catch-up slips: a class "has started" a lesson when at least one active
// student has it ticked in bookwork.csv; a student owes it when their own box is unticked. Lessons in a
// topic with an unresolved N-award come first (flagged). Only the student ID, class and lesson codes /
// titles go to Firebase, never names.
const path = require('path');
const { admin, readCSV, activeStudents } = require('./lib');
const args = process.argv.slice(2), dir = args[0], dry = args.includes('--dry');
if (!dir) { console.error('Usage: node push_catchup.js <tracker folder> [--dry]'); process.exit(1); }
const manifest = require(path.join(__dirname, '..', 'manifest.json'));
// course key -> {lessons by code, topics}
const courses = {};
manifest.years.forEach(y => y.courses.forEach(c => {
  const key = y.id + '/' + c.id, byCode = new Map(), topics = [];
  c.topics.forEach(t => { const ls = []; t.lessons.forEach(l => { if (!byCode.has(l.code)) byCode.set(l.code, { id: l.id, title: l.title.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '').trim() }); ls.push(l.code) });
    topics.push({ label: (t.num ? t.num + ' ' : '') + t.name, lessons: [...new Set(ls)] }) });
  courses[key.toLowerCase()] = { key, byCode, topics };
}));
const classes = readCSV(dir, 'classes.csv'), students = activeStudents(classes);
const book = new Set(readCSV(dir, 'bookwork.csv').filter(r => r.id && r.lesson).map(r => r.id + '|' + r.lesson));
const naw = readCSV(dir, 'nawards.csv').filter(r => r.id && r.date && !/^resolved/i.test(r.status) && r.kind !== 'task');
const byClass = {}; students.forEach(s => (byClass[s.class] ||= []).push(s));
const docs = [];
Object.entries(byClass).forEach(([cls, list]) => {
  const course = courses[(list.find(s => s.course) || {}).course?.toLowerCase()] || null;
  const ids = new Set(list.map(s => s.id)), active = new Set();
  book.forEach(k => { const i = k.indexOf('|'); if (ids.has(k.slice(0, i))) active.add(k.slice(i + 1)) });
  const lessons = [...active].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  list.forEach(s => {
    const owed = lessons.filter(l => !book.has(s.id + '|' + l));
    const ns = new Set(); naw.filter(r => r.id === s.id).forEach(r => { const t = course && course.topics.find(t => t.label === r.topic); if (t) t.lessons.forEach(l => ns.add(l)) });
    const ordered = owed.filter(l => ns.has(l)).concat(owed.filter(l => !ns.has(l)));
    docs.push({ id: s.id, classes: [cls], owed: ordered.map(code => { const m = course && course.byCode.get(code); return { code, title: m ? m.title : '', lesson: m ? m.id : '', naw: ns.has(code) } }) });
  });
});
if (dry) { docs.forEach(d => console.log(d.id, d.classes[0], d.owed.length + ' owed' + (d.owed.some(o => o.naw) ? ' (N-award)' : ''))); console.log(docs.length + ' students (dry run, nothing sent).'); process.exit(0) }
(async () => {
  const a = admin(), db = a.firestore(), now = a.firestore.FieldValue.serverTimestamp();
  for (let i = 0; i < docs.length; i += 400) { const b = db.batch(); docs.slice(i, i + 400).forEach(d => b.set(db.collection('students').doc(d.id.toLowerCase()), { classes: d.classes, owed: d.owed, updated: now })); await b.commit() }
  console.log('Sent ' + docs.length + ' student(s).');
})().catch(e => { console.error(e.message || e); process.exit(1) });
