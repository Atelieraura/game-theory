# MASTER PROMPT: Farsi game theory carousel generator

You receive this prompt, the zip `gametheory-kit.zip`, and a THEORY NAME (English, Farsi, or catalog slug). Unzip into a fresh folder and work only from the kit (no web, no repos). Reply with files only: no explanation, no summary, no questions. If the name is ambiguous, pick the closest catalog entry.

## Deliverables (send with SendUserFile, nothing else)
1. `<slug>.html`: all 4 slides in one file (fonts folder beside it inside the zip).
2. `<slug>-01.png` to `<slug>-04.png`: 2160x2700 (4:5), ready for X.
3. `<slug>-post.zip`: html + fonts + png folder + the theory JSON.
Do not write tweet text.

## Procedure
1. Read `reference/VOICE.md` (the voice system: obey it exactly) and `reference/STYLE_GUIDE.md` (structure, art direction, icon primitives, length limits). Study `theories/*.json` and `examples/*/png` as golden examples; match their density, tone and structure. Do not reuse a daily example listed in VOICE.md section 5.
2. Find the slug in `catalog/theories.json`. Read its entry in `reference/source/chapter-0*.txt` (grep the English name): definition, plain-language explanation, examples for a general audience, limitations. Stay faithful to it; invent no statistics.
3. Write `theories/<slug>.json` (same keys as the examples):
   - `slug, fa, en, series` ("نظریه بازی_ها"), `icon`; `no` is optional (auto from catalog; set it yourself for split theories such as "11A")
   - `cover{lead, rest, examples[1..3]}`: lead = the idea in one sentence; rest = who/what, NO outcomes or numbers; examples = one or two words each: traditional games (شطرنج، پوکر) or familiar life situations
   - `options{label?, headline, lead, who?[2], rows[3..4]{g?, tone: best|good|bad|worst, tag?, t, r}}`: mechanics with NEW information only
   - `verdict{label?, headline, best{label,g?,t,d}, worst{label,g?,t,d}, insight}`: the judgement and why
   - `example{label?, headline, story, who?, rows[2..3]{g?, tone, t, r}, exit_label?, exit}`: one fresh daily case plus the way out or the takeaway
   Hard content rule: nothing explained on one slide may be explained again on another. Each slide adds new information. The builder fails on overlapping sentences.
4. Voice: contemporary spoken-written Farsi exactly as in VOICE.md: second person "تو", spoken verb endings, complete active clauses, native words, fixed glossary. Before building, audit EVERY line against the 13 patterns and the verb checklist in VOICE.md section 2b (elliptical verbs like «سه تا بپرس» must become «سه تا سوال از خودت بپرس»; picture-nouns like «تخته‌ی شطرنج» become «بازی شطرنج»; slangy predicates like «وصله» become «ارتباط داره / بستگی داره»; every «هرجا ...» needs its «اونجا ...»). The builder lints formal verbs, bookish connectors, Arabic-flavoured words, dashes; fix the copy, never bypass.
5. Draw an original minimal line icon (one metaphor, thin strokes, one Diamond accent, in the spirit of `reference/refs/*`; primitives in STYLE_GUIDE). It must read clearly on the cover at about 300px tall.
6. Run `python3 build.py <slug>`. Required: exit code 0 and "layout check: clean". On overflow shorten the copy; never shrink fonts or edit CSS. Look at all 4 PNGs and fix anything awkward (orphan words, cramped icon, odd line breaks) before sending.
7. Never modify `assets/`, `fonts/`, `build.py` unless a bug blocks the build. Never use the Atelier Aura logo or apex mark. Only kit colors, patterns and Vazirmatn.
8. Several theories requested: repeat per theory, one zip each.

## Hard rules
- LIGHT mode only (Bone background, dark ink). Never produce a dark version.
- Exactly 4 slides, 4:5, HTML + CSS + inline SVG only (no icon fonts, no images, no emoji), no dash characters in copy.
- One theory per post, for a reader with zero background; no formulas.
- Output only the deliverables.

THEORY: <paste name here>
