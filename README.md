# Dorey Desk

Teaching cards and question generators for NSW Stage 6 Mathematics. Lessons are organised
Year → Course → Topic → Lesson.

Live site: https://cooperdorey.github.io/dorey-desk/ (the repo was called Stage-6-Lessons until October 2026).
Open a lesson, copy cards as images into OneNote, and toggle the worked solutions.

## How it fits together

```
index.html                 the app
assets/app.css, app.js     styles and behaviour
classroom/                 classroom tools (seating chart, attendance tracker), listed in classroom.json
scripts/build_manifest.py  builds manifest.json (the lesson list) and checks lessons
lessons/
  year-12/                 _meta.json → {"name": "Year 12"}
    maths-advanced/        _meta.json → {"name": "Mathematics Advanced"}
      01-differential-calculus/          _meta.json → {"name": "Differential calculus"}
        1.01-the-derivative-of-exponential-functions.html
```

The start page offers Lessons, Generators or Classroom. Lessons steps through Year → Course → Topic, then
asks **Lessons** or **DRB**. Lessons opens the topic's lessons down the side; DRB shows the
topic's Dorey's Resource Book to read in the page, download as a PDF or open in a new tab.
All of it comes from the folders.

## Dorey's Resource Book (DRB)

Put the booklet's PDF in its topic folder as `drb.pdf`:

```
lessons/year-12/maths-advanced/01-differential-calculus/drb.pdf
```

That's all: the next build picks it up, the DRB tile lights up (it says "Coming soon" until
then), and lessons in that topic get a link to it in the side panel. To update the booklet,
replace the file; the site makes browsers fetch the new copy.

Other editions can sit beside it as `drb-<label>.pdf` (for example `drb-student.pdf` or
`drb-print.pdf`) and show as extra download buttons.

Course folders also set their short name, colour and order in `_meta.json`:

```json
{"name": "Mathematics Advanced", "short": "12 ADV", "colour": "#1F3A68", "order": 3}
```

A course folder with no lessons yet shows on the home page as "Coming soon".

The menus come from the folders. A new year, course or topic is just a new folder
(with a `_meta.json` for its display name). The number at the front of a topic folder
sets its order and is shown in the menu ("1 · Differential calculus").

Every push to `main` runs `.github/workflows/pages.yml`, which rebuilds the lesson list,
checks every lesson file, and publishes the site. If a lesson has a problem (missing
title, unclosed `$`, unbalanced `<div>`), the run fails and the live site stays as it was;
the run log says which file and what to fix.

## Generators

The start page offers **Lessons** or **Generators**. Generators live in `generators/`,
one self-contained page each, listed in `generators/generators.json`:

```json
[{"file": "question-generator.html", "name": "Question generator",
  "desc": "Random questions with worked solutions.", "courses": ["12 ADV", "11 ADV"]}]
```

`courses` uses the courses' `short` names, so the chips pick up the course colours.

There are three generators, all drawing on the same question bank (`generators/engine.js`):

- **Question generator**: random questions with worked solutions, on screen.
- **LSQ generator**: a Low Stakes Quiz on two A4 pages, sized to a time you set.
- **Homework generator** (`homework.html`): a weekly two-page A4 sheet (one sheet printed double-sided) set out like an HSC
  extended-response question. Its parts (a), (b), (c)… run from short skills to multi-step
  questions, with marks in the margin and lined working space. The 2 and 3 mark lessons are
  preferred, with at most two 1-mark parts. The suggested time uses the HSC rate of 1.8 minutes
  a mark. Parts never split across the two sides. It downloads as a PDF, with a separate sample-answers PDF. The class, week, due date and
  seed all go in the link, so a saved link rebuilds the same sheet.

Every LSQ and homework page has a faint **sheet code** centred under the footer (seed, marks,
HSC setting and ticked lessons). Type it into the Seed box and press Generate to rebuild that exact
sheet and its answers.

**HSC questions.** `generators/hsc-bank.js` holds past HSC questions (2020 to 2026), each tagged to
a lesson, with its paper year and question number. Both the homework and LSQ generators have an
"HSC questions" setting: as set, the same question with new numbers, a mix of both, or generated
questions only. The answer key names the paper and question. Only questions that read without a
diagram are included; where one was shortened the citation says so. To add a question, append a
`hsc(...)` entry (see the comments at the top of the file), then run
`node scripts/check_generators.js` (add `--all` to test every lesson generator too).

**Homework to LSQ.** After generating a homework, "Make this week's LSQ" opens the LSQ generator
linked to it. The quiz has one *twin* of each homework part (same skill, new numbers, never the
same question) plus a few review questions from the lessons ticked on the LSQ page. The linked
LSQ's sheet code starts with the homework's code, so either sheet's code rebuilds both. Shared
logic (drawing questions, building a homework set, sheet codes) is in `generators/week.js`.

The question generator's topics and lessons are the `TOPICS` list near the bottom of its
`<script id="engine">`. Each lesson points at a generator function that returns the question,
the worked-solution lines and the answer. Lesson ids appear in shared links, so keep them
stable once used.

## Classroom

The start page's **Classroom** tile lists classroom tools from `classroom/classroom.json`
(`file`, `name`, `desc`), one self-contained page each in `classroom/`.

- **Seating chart** (`seating.html`): the room as an SVG: 3 rows of 8 desks, each row split into two tables
  of 4, then a front row of 4 desks plus one double-length desk on the right; windows down the whole left wall,
  the door in the right-hand wall near the bottom corner and the teacher lectern in the bottom-left corner
  turned 45°. The front is at the bottom. Each desk is a `<g data-desk="n">` (1–29, row by row from the top left).
  **Upload class list** reads an `.xlsx` (first sheet) or `.csv` in the browser, with the last name in column A and the
  first name in column B (or one column of "Last First" or "Last, First"); columns headed First name / Last name work in either order (a "Name" header is skipped). Click a name, then a desk, to seat it; click a
  seated name and another desk to swap, or Return to list. **Download A4 PDF** draws the plan (with an optional
  class name as the heading) onto one A4 landscape page using the vendored jsPDF. The spreadsheet reader is
  a small built-in unzip and XML reader (no library), so it handles `.xlsx`, not the old `.xls`.

**Saving plans.** *Save plan* stores the plan on screen under the class name in the browser's own
storage (`localStorage`, key `doreyDesk.seating.plans.v1`). Saved plans are listed down the left side, like the
lessons, and clicking one opens it. The × deletes it, and *New plan* starts a blank one. Plans, and the student
names in them, stay in that browser on that computer: they are never uploaded and do not sync between devices.
Never commit student names, class lists or exported seating PDFs to this public repository.

## A lesson file

```html
---
code: 1.01
title: The Derivative of Exponential Functions
---

<div class="c"><div class="h">We Do 2<span>Episode 1 · Derivative of e to a power</span></div><div class="b" style="min-height:300px">
Differentiate $y=3e^{2x+5}$.
<div class="ws">$\dfrac{dy}{dx}=6e^{2x+5}$</div>
</div></div>
```

- One `<div class="c">` per card, in teaching order.
- Card labels containing **We Do** or **your turn** go in the right-hand column.
- Maths goes between `$ … $`.
- Worked solutions go in `<div class="ws">` under their question: hidden in lesson
  view, shown in green with **Show answers**.
- A lesson can have **versions** for differently pitched classes (Year 11 Standard A, B and C):
  save them as `1.01-<slug>.A.html`, `1.01-<slug>.B.html`, `1.01-<slug>.C.html`. They show as one lesson
  with A / B / C buttons, and the site remembers the version last used in each course. A course can
  rename its buttons in `_meta.json`, e.g. `"versions": {"B": "ATAR", "C": "HSC"}` for Standard 1.
- Older lessons (Year 11, topic 8) keep their solutions as separate cards after a
  `<!-- solutions -->` line. Either style works.

## Lesson PDFs

Every push builds a PDF of every lesson (`scripts/build_pdfs.py`, run by `pages.yml`): one with the
worked solutions hidden, for writing on in OneNote or GoodNotes, and one with them shown. They're
vector PDFs, so text and maths stay sharp at any zoom, on A4-landscape-shaped pages with the two
columns at full size. Lessons with Re-teach cards also get separate re-teach PDFs (portrait, one card per row). Cards are never cut in half; a printer fits each page to A4. The lesson page's **Download PDF** button
gets the one that matches the view (press **Show answers** first for the answers PDF). Only
lessons that changed are rebuilt; if the PDF step fails, the site still publishes.

## Editing

- **On github.com:** open the lesson file, press `.` to open the editor, make the change,
  and commit. The site updates about a minute later.
- **Ask Claude** in the Lesson Creator project to add or fix a lesson; it can push here
  directly once GitHub is connected.

## Previewing on your own computer

Browsers won't load lessons from a double-clicked file, so run a tiny server:

```
python3 scripts/build_manifest.py
python3 -m http.server
```

then open http://localhost:8000.

## Cover and student sites

`publish/cover.json` and `publish/student.json` list the lessons each audience can see; every push to main
rebuilds those sites at `/<path>/` (the `path` in each file). Publish or withdraw lessons with
`python3 scripts/audience.py add|remove|list <cover|student> [entries]`, then commit and push.
