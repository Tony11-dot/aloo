# aloo — notes for Claude Code

Static midterm-practice site for Technion 234114/7 (C). Read `README.md` for the layout and `docs/CONTENT_SPEC.md`
before touching exams.

## Commands
- `npm run build` — full rebuild (toolchain, all 20 exams with validation, site, rules audit). Takes a few minutes.
- `node tools/build_exams.js content/eXX[/qN]` — rebuild/validate one exam or question; must print `BUILT` / `OK`.
- `npm run site` — reassemble `public/index.html` after editing anything in `src/`.
- `npm test` (all exams) / `npm run test:quick` — Playwright e2e against `public/`. Must end with "all checks passed".
- `npm run test:compiler` — differential test of the in-browser compiler against gcc; run it after touching `compiler/` or `src/wasi.js`.

## Invariants (do not break)
- `public/` is generated. Edit `src/` or `content/`, then rebuild. Never hand-edit `public/exams/*.json`.
- Exam format matches the real midterm: `midterm_quiz_qN`, unchanged `main`, commented `// printIDontKnow();`,
  output via printf without trailing newline. Any content change must pass `tools/build_exams.js` (gcc == browser
  compiler on every test, examples correct, every `wrong_*.c` caught). Never weaken a check to make a build pass.
- In the browser compiler `long` is 32-bit; content uses `long long` for 64-bit values.
- The page must work as both a GitHub Pages site (`public/index.html`, full document) and a claude.ai artifact
  (`build/artifact/index.html`, fragment: no doctype/html/head/body; scripts only from cdnjs/jsdelivr/unpkg; fonts only
  from Google Fonts; hash routes are plain `#name`). Downloads go through `claude.use("downloads")` inside claude.ai
  (only .zip is allowed there) and a plain `<a download>` elsewhere.
- No analytics, cookies or tracking: the Privacy/Cookies pages promise this. Update them if storage keys change.
- Design system lives in the `:root` tokens in `src/style.css` (cool paper + ink navy, one highlighter-yellow accent,
  IBM Plex family, Reem Kufi for the Arabic wordmark). Light and dark themes both defined via tokens. Respect
  `prefers-reduced-motion`. No frameworks, no bundler: vanilla JS in `src/app.js`.
- Footer credits Tony → https://github.com/Tony11-dot.

## Delivery
- Everything an exam needs (statements, skeletons, examples, ~200 hidden tests, solutions) is one `public/exams/eXX.json`, loaded from the site's own origin; the compiler is `public/cc.wasm` + `public/toolchain.json`. Nothing is supplied by the student. A missing or incomplete file shows an error (`validExam` in `src/app.js`), never an empty exam.
- The statement stays visible next to the editor (stacked above it on a phone), laid out like the printed exam.
- CodeMirror loads on demand from cdnjs with a pinned version and SRI hashes (`CM_*` in `src/app.js`); update the hashes with the version.

## Style
- `src/app.js` is one IIFE, ES5-style functions, `$`/`$$`/`el`/`esc` helpers; escape every dynamic string with `esc()`.
- Commit in small logical commits; run `npm run test:quick` before each push.
