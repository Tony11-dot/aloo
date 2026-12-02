// One place for every path the tools use.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
module.exports = {
  ROOT,
  SRC: path.join(ROOT, 'src'),            // web app sources (shell.html, style.css, app.js, worker.js, wasi.js)
  CONTENT: path.join(ROOT, 'content'),    // exam sources: eXX/{exam.json, qN/{meta.json, skeleton.c, solution.c, gen.py, wrong_*.c}}
  COMPILER: path.join(ROOT, 'compiler'),  // xcc/wcc toolchain bundle + aloo's scanf override
  VENDOR: path.join(ROOT, 'vendor'),      // third-party CSS inlined into the page
  PUBLIC: path.join(ROOT, 'public'),      // the deployable static site (generated, committed, served by GitHub Pages)
  BUILD: path.join(ROOT, 'build'),        // scratch output, git-ignored (claude.ai artifact fragment)
};
