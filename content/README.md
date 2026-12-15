# Content

Everything the book shows lives here. The app, the EPUB and the print PDF all read these files — nothing is hard-coded.

```
content/
  book.json            title, description, author, and the Parts (sections) with their topic-number ranges
  topics/<slug>.json   one file per topic: 4 pages of structured content
```

## Add a topic

1. **From the slide HTML** (the 4-slide Atelier Aura format):
   ```bash
   npm run import:html -- path/to/new-topic.html      # one file
   npm run import:html -- path/to/Html                # a whole folder
   ```
   This writes `content/topics/<file-name>.json`. The number shown in the slide header ("Game Theory / 27") becomes the
   topic number; `11A`/`11B` style suffixes are supported.
2. `npm run check` — validates slugs, page count (4), allowed tags and that the number falls inside a Part.
3. `npm run build:downloads` — regenerates the EPUB and the print PDF (needs Playwright's Chromium: `npx playwright install chromium`).
4. Commit. GitHub Actions rebuilds and deploys the site. Reading progress and bookmarks of existing readers are unaffected
   (they are keyed by `slug:page`, never by position).

Topics are ordered by number, so a new topic 52 lands between 50 and 58 automatically.

## Parts

`content/book.json → parts` maps number ranges to sections. A Part with no topics is hidden. Edit the Persian/English
names freely; add a Part by adding a range.

## Hand-writing a topic

A topic is plain JSON (see any file in `topics/`). Pages are trees of `{ t: tag, c: class, a: attributes, k: children, x: text }`.
Allowed tags are listed in `scripts/validate-content.ts`; the classes (`row`, `card`, `kicker`, `gp`, …) are styled in
`src/styles/page.css` (web/print) and `scripts/epub.css` (EPUB).
