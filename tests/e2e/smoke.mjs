// Smoke e2e minimal : l'app (front :3000, API :8001) doit être démarrée avant.
import { chromium } from 'playwright'

const FRONT = process.env.FRONT_URL || 'http://localhost:3000'
const API = process.env.API_URL || 'http://localhost:8001'

const fail = (msg) => { console.error('FAIL:', msg); process.exit(1) }

const health = await fetch(`${API}/api/inventory`)
if (!health.ok) fail(`API /api/inventory -> ${health.status}`)

const browser = await chromium.launch()
const page = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(FRONT, { waitUntil: 'networkidle' })
await page.waitForSelector('aside, nav, .sidebar', { timeout: 15000 })
const title = await page.title()
await page.locator('a[href="/inventory"]').first().click()
await page.waitForURL('**/inventory')
await page.waitForSelector('table, main', { timeout: 15000 })
await browser.close()

if (errors.length) fail(`erreurs JS: ${errors.join(' | ')}`)
console.log(`PASS: front ${FRONT} (titre "${title}"), navigation /inventory OK`)
