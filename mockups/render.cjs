// Render a mockup HTML template to a PNG at exact pixel size.
// Usage: node render.cjs <file.html> <width> <height> <out.png>
const { chromium } = require('playwright');
const [,, file, w, h, out] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  await p.goto('file://' + require('path').resolve(file), { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: +w, height: +h } });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
