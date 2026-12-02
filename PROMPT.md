# Prompt for Claude Code

Open a terminal in this folder (`cd ~/dev/aloo`), start `claude`, and paste everything below the line.

---

You're working on **aloo** (this folder): a static midterm-practice site for Technion 234114/234117 (C) with 20
original exams, an in-browser C compiler (xcc → WebAssembly) and a Gradescope-style autograder. Read `README.md`,
`CLAUDE.md` and `docs/CONTENT_SPEC.md` first; follow the invariants in `CLAUDE.md` throughout.

Goal: make it polished, fast and correct, then publish it on GitHub Pages at https://tony11-dot.github.io/aloo/.
Work through these phases in order. Commit after each phase. Keep `npm run test:quick` green the whole time.

**1. Baseline.** `npm install`, `npx playwright install chromium`, `npm run build`, `npm test`. Fix anything that fails
on this machine before changing anything else (macOS: `gcc` is Apple clang; that's fine).

**2. Correctness hardening.**
- Differential-test the compiler stack against native gcc: write a throwaway generator of small C programs that
  exercise scanf (`%d %c %s %lld %lf %x`, `" %c"`, literals, EOF behaviour) and printf (`%d %u %ld %lld %c %s %x %f
  %.Nf %e %g`, widths, flags), loops, arrays, malloc/free, integer edge cases. Compare `node tools/wcc.js` output with
  gcc for each; fix real mismatches in `compiler/aloo_scanf.c` or `src/wasi.js` (and add a short note in
  `compiler/README.md`). Report differences you decide are acceptable.
- Edge cases in the grader: huge outputs, a program that allocates without limit, 200 timeouts in one question,
  localStorage full, reloading mid-exam, the bell firing while grading. Nothing may hang the tab or lose an attempt.

**3. Content QA (all 60 questions, Hebrew and English).** Check each statement for ambiguity, typos and unnatural
Hebrew; check that stated bounds match `gen.py`; that examples and explanations are right; that titles are good.
Fix via `content/` and rebuild that exam with `node tools/build_exams.js content/eXX` (must print BUILT). Don't make
questions easier. List every change in your final report.

**4. Polish the UI.** Review every view (home, exam lobby, workspace, results, compiler, history, grading, privacy,
terms, cookies) at 1440, 1024 and 390 px, light and dark, with real Playwright screenshots you actually look at. Fix
spacing, alignment, overflow, RTL issues, focus states, contrast (WCAG AA), keyboard use, and empty/error states
(compiler fails to load, exams fail to load). Nice-to-haves if cheap: a draggable split between statement and
editor, and remembering the dock height. Keep the existing design language; don't add frameworks or generic
"AI-looking" styling.

**5. Performance.** Measure first: page weight, time to "C compiler ready", time to grade an exam, Lighthouse
(mobile). Then improve, for example: ship the compiler as a binary `.wasm` and use `WebAssembly.compileStreaming`,
cache the compiled compiler module (Cache API/IndexedDB), lazy-load CodeMirror on pages that need it, trim font
weights, avoid layout shift. It must still work as a claude.ai artifact (see `CLAUDE.md`). Report before/after numbers.

**6. Public-site extras.** Proper `<title>`/description, Open Graph + Twitter card (generate a 1200×630 PNG
social image in the site's style), a `404.html`, and `robots.txt`. Update the Privacy/Cookies pages if anything they
describe changed.

**7. Publish.** If `gh` isn't installed or logged in, tell me exactly what to run. Then:
- Create the repo if it doesn't exist: `gh repo create Tony11-dot/aloo --public --source . --remote origin --push`
  (otherwise add the remote and push `main`).
- Enable Pages with GitHub Actions as the source (`gh api -X POST repos/Tony11-dot/aloo/pages -f build_type=workflow`,
  or update it if Pages already exists), then watch the "Deploy to GitHub Pages" workflow until it succeeds.
- Verify the live site: `BASE_URL=https://tony11-dot.github.io/aloo/ node tests/e2e.cjs --quick` must pass.

**8. Report.** The live URL, what you changed in each phase, before/after performance numbers, any content
changes, and anything you chose not to do and why.
