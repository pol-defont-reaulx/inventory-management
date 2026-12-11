// Playwright scenario template (playwright-core + preinstalled headless Chrome).
// Copy to .agent/e2e/<name>.mjs, edit the SCENARIO section, run:
//   node .agent/e2e/<name>.mjs
// Env: BASE_URL (default http://127.0.0.1:3000), EVIDENCE_DIR (default .agent/evidence), SCENARIO_NAME.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('/tmp/pw/node_modules/playwright-core'));
}

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || '.agent/evidence';
const NAME = process.env.SCENARIO_NAME || path.basename(process.argv[1] || 'scenario', '.mjs');
const CHROME = process.env.PRODUCER_HEADLESS_SHELL_PATH || '/usr/local/lib/chrome-headless-shell/chrome-headless-shell';

fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

let failures = 0;
let stepNo = 0;
const consoleErrors = [];
const badResponses = [];

function check(cond, msg) {
  if (cond) { console.log(`  ok   ${msg}`); } else { failures++; console.log(`  FAIL ${msg}`); }
}

async function shot(page, label) {
  const file = path.join(EVIDENCE_DIR, `${NAME}-${String(stepNo).padStart(2, '0')}-${label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

async function step(page, name, fn) {
  stepNo++;
  const before = failures;
  try {
    await fn();
  } catch (e) {
    failures++;
    console.log(`  FAIL exception: ${e.message.split('\n')[0]}`);
  }
  const file = await shot(page, name).catch(() => '(no screenshot)');
  console.log(`${failures === before ? 'PASS' : 'FAIL'} ${name}  [${file}]`);
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(10000);
page.on('pageerror', (e) => consoleErrors.push(String(e)));
page.on('response', (r) => { if (r.url().includes('/api') && r.status() >= 500) badResponses.push(`${r.status()} ${r.url()}`); });

// ---------------- SCENARIO (edit below) ----------------
let initialCount = 0;

await step(page, 'open inventory page', async () => {
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Inventory' }).click();
  await page.waitForSelector('table tbody tr');
  initialCount = await page.locator('table tbody tr').count();
  const toggle = page.getByTestId('low-stock-toggle');
  check(await toggle.isVisible(), 'Low stock only toggle is visible');
  check(!(await toggle.isChecked()), 'Low stock only toggle starts unchecked');
  check(await page.getByText('Low stock only').isVisible(), 'Low stock only label is visible');
  check(initialCount > 4, `initial inventory rows (${initialCount}) > 4`);
});

await step(page, 'enable low stock only toggle', async () => {
  const toggle = page.getByTestId('low-stock-toggle');
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/inventory') && r.url().includes('low_stock=true')),
    toggle.check()
  ]);
  check(response.status() === 200, `GET /api/inventory?low_stock=true returned ${response.status()}`);
  await page.waitForSelector('table tbody tr');

  const rows = page.locator('table tbody tr');
  const lowCount = await rows.count();
  check(lowCount > 0 && lowCount < initialCount, `filtered rows (${lowCount}) < initial (${initialCount})`);

  for (let i = 0; i < lowCount; i++) {
    const cells = rows.nth(i).locator('td');
    const qty = Number(await cells.nth(3).innerText());
    const reorder = Number(await cells.nth(4).innerText());
    const statusText = (await cells.nth(8).innerText()).trim();
    check(qty <= reorder, `row ${i} qty (${qty}) <= reorder_point (${reorder})`);
    check(statusText.toLowerCase() === 'low stock', `row ${i} status is Low Stock (${statusText})`);
  }
});

await step(page, 'disable low stock only toggle', async () => {
  const toggle = page.getByTestId('low-stock-toggle');
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/inventory') && !r.url().includes('low_stock=true')),
    toggle.uncheck()
  ]);
  check(response.status() === 200, `GET /api/inventory returned ${response.status()}`);
  await page.waitForSelector('table tbody tr');
  const restoredCount = await page.locator('table tbody tr').count();
  check(restoredCount === initialCount, `restored rows (${restoredCount}) === initial (${initialCount})`);
});
// ---------------- END SCENARIO ----------------

check(consoleErrors.length === 0, `no uncaught page errors ${consoleErrors.join(' | ')}`);
check(badResponses.length === 0, `no HTTP>=500 from /api ${badResponses.join(' | ')}`);

await browser.close();
console.log(failures === 0 ? 'RESULT: PASS' : `RESULT: FAIL (${failures} failed checks)`);
process.exit(failures === 0 ? 0 : 1);
