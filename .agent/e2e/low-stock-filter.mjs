// Playwright scenario: Low stock only filter on Inventory page
// Run: NODE_OPTIONS="" NODE_PATH=/tmp/pw/node_modules node .agent/e2e/low-stock-filter.mjs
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

await step(page, 'open inventory page', async () => {
  await page.goto(`${BASE_URL}/inventory`, { waitUntil: 'networkidle' });
  await page.waitForSelector('tbody tr');
  const count = await page.locator('tbody tr').count();
  check(count === 32, `initial inventory has 32 rows (got ${count})`);
});

await step(page, 'toggle low stock only ON (real API)', async () => {
  const toggle = page.locator('[data-testid="low-stock-toggle"]');
  await toggle.click();
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 4);
  const badges = await page.locator('tbody tr td:last-child .badge').allTextContents();
  check(badges.length === 4, `4 rows visible (got ${badges.length})`);
  check(badges.every((b) => b.trim() === 'Low Stock'), `all badges are Low Stock (got ${JSON.stringify(badges)})`);
});

await step(page, 'toggle low stock only OFF (real API)', async () => {
  const toggle = page.locator('[data-testid="low-stock-toggle"]');
  await toggle.click();
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 32);
  const count = await page.locator('tbody tr').count();
  check(count === 32, `all 32 rows restored (got ${count})`);
});

await step(page, 'toggle low stock only ON with mixed-status API payload (client-side guard)', async () => {
  await page.route('**/api/inventory**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        { id: '1', sku: 'LOW-1', name: 'Low Item', category: 'Sensors', warehouse: 'London', quantity_on_hand: 10, reorder_point: 20, unit_cost: 5.0, location: 'London', last_updated: '2025-12-01' },
        { id: '2', sku: 'ADQ-1', name: 'Adequate Item', category: 'Sensors', warehouse: 'London', quantity_on_hand: 25, reorder_point: 20, unit_cost: 5.0, location: 'London', last_updated: '2025-12-01' },
        { id: '3', sku: 'STK-1', name: 'In Stock Item', category: 'Sensors', warehouse: 'London', quantity_on_hand: 100, reorder_point: 20, unit_cost: 5.0, location: 'London', last_updated: '2025-12-01' },
      ]),
    });
  });
  const toggle = page.locator('[data-testid="low-stock-toggle"]');
  await toggle.click();
  await page.waitForTimeout(300);
  const badges = await page.locator('tbody tr td:last-child .badge').allTextContents();
  check(badges.length === 1, `only 1 low-stock row visible even if API returns mixed statuses (got ${badges.length})`);
  check(badges.every((b) => b.trim() === 'Low Stock'), `no Adequate or In Stock visible (got ${JSON.stringify(badges)})`);
});

check(consoleErrors.length === 0, `no uncaught page errors ${consoleErrors.join(' | ')}`);
check(badResponses.length === 0, `no HTTP>=500 from /api ${badResponses.join(' | ')}`);

await browser.close();
console.log(failures === 0 ? 'RESULT: PASS' : `RESULT: FAIL (${failures} failed checks)`);
process.exit(failures === 0 ? 0 : 1);
