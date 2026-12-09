// The site's own code-rules check (src/app.js, the "course rules check" section), loaded for the build tools so the
// build and the site cannot disagree about what a rule flags.
'use strict';
const fs = require('fs'), path = require('path');
const P = require('./paths');
const app = fs.readFileSync(path.join(P.SRC, 'app.js'), 'utf8');
const a = app.indexOf('// ---------------------------------------------------------------- course rules check');
const b = app.indexOf('// ---------------------------------------------------------------- diff');
if (a < 0 || b < a) throw new Error('src/app.js: rules-check section markers not found');
const r = new Function(app.slice(a, b) + '\nreturn { rulesCheck: rulesCheck, csRulesCheck: csRulesCheck, csSplit: csSplit, CS_GIVEN: CS_GIVEN };')();
// rulesCheck (C) is the export; the C# (Bagrut) check and its helpers hang off it.
module.exports = r.rulesCheck;
module.exports.cs = r.csRulesCheck;
module.exports.csSplit = r.csSplit;
module.exports.CS_GIVEN = r.CS_GIVEN;
