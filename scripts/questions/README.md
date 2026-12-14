# Questions cards and sheets: the tools

A lesson's practice questions live in its HTML file as hidden `Questions …` cards (format and rules are in
the repo's `CLAUDE.md`, section "Questions button / Sheet button"). These two scripts write them.

## `addq.py LESSON.html SPEC.py [--tier=N] [--conc=N] [--rev=N]`
Appends the Questions cards to a lesson file, numbered 1…N through the lesson. Refuses to run if the file
already has Questions cards (strip from the `<!-- Questions cards: …` comment to the end of the file first).

`SPEC.py` is plain Python. It defines:

| name | meaning |
|---|---|
| `EP` | the card span text, e.g. `'Episode 7 · Trigonometric functions'` |
| `TIERS` | list of `(for_we_dos, [(prompt, solution), …])`, one entry per DRB-style tier; `for_we_dos` is the We Do slide(s) that show the tier in Present, e.g. `'2'` or `'2,3'` |
| `CONC`, `REV` | lists of `(prompt, solution)` for the Conceptual and Revision cards (sheet only) |

Prompts and solutions are HTML with `$…$` maths. Use `\lt` for less-than (a bare `<` breaks the HTML),
`<div class="pt">(a) … <em class="mk">(2 marks)</em></div>` for parts, and `<br>` between solution lines.
Aim for at least 5 questions per tier, easiest to hardest, with a `ws` solution for each.

## `figs.py` (diagrams so a sheet stands on its own)
Import inside a spec: `from figs import plot, plotY, figs, sector`.

- `plot(fn, a, b, shade=True, strips=None, xr=None, yr=None, marks=None)` graph of `y = fn(x)` with the region to
  the x-axis on `[a, b]` shaded (blue above, red below). `marks` = x tick labels (default `a` and `b`; `[]` for none).
- `plotY(g, y1, y2)` region between the curve `x = g(y)` and the y-axis.
- `figs(*items, labels=False)` several figures stacked in one question (`labels=True` adds (a), (b)… captions).
- `sector()` the sector diagram.

Append the returned string to a prompt: `'Find the area…' + plot(lambda x: x*x, 0, 2)`.

## Checking
Every answer must be checked numerically (sympy) before the cards are published. See `examples/` for a spec
without diagrams (`trig-no-diagrams.py`) and one with them (`areas-with-diagrams.py`).

```bash
python3 scripts/questions/addq.py lessons/year-12/maths-advanced/02-integral-calculus/2.07-….html my_spec.py
python3 scripts/build_manifest.py
```

## Standard 1 diagrams in `figs.py`
`tri(v, hz, hyp, angle, at='base'|'top', names, flip)` right-angled triangle (labels are strings, `'?'` for the unknown);
`rect(w_label, h_label, diag_label)` rectangle with optional diagonal; `elev(angle, h_label, d_label, depression=False)` observer
and target (elevation or depression); `bearing([(bearing_deg, 'label'), …], names='ABC')` path drawn at true bearings from a
north line. Append the returned string to a prompt, or put several in `figs(...)`.

Standard 1 sheets are kept short: `--tier=3 --conc=3 --rev=2` keeps that many questions per card, spread from easiest to hardest
(a question that leans on another, e.g. "the same bag", is skipped). The spec keeps the full bank.

`--drop=1,3,5` leaves those tiers off the sheet (their We Do slides join the nearest kept tier).
