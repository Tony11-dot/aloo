// Renders tools/social.html to src/social.png (1200x630 Open Graph / Twitter card). Run by hand when the design changes:
//   node tools/make_social.js   (needs Playwright + network for Google Fonts)
'use strict';
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(__dirname, 'social.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, '..', 'src', 'social.png') });
  await b.close();
  console.log('src/social.png written');
})();
