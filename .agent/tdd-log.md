# TDD Log

## RED
Command:
```bash
NODE_OPTIONS="" NODE_PATH=/tmp/pw/node_modules node .agent/e2e/low-stock-filter.mjs
```
Output:
```
  ok   initial inventory has 32 rows (got 32)
PASS open inventory page  [.agent/evidence/low-stock-filter-01-open-inventory-page.png]
  ok   4 rows visible (got 4)
  ok   all badges are Low Stock (got ["Low Stock","Low Stock","Low Stock","Low Stock"])
PASS toggle low stock only ON (real API)  [.agent/evidence/low-stock-filter-02-toggle-low-stock-only-on-real-api-.png]
  ok   all 32 rows restored (got 32)
PASS toggle low stock only OFF (real API)  [.agent/evidence/low-stock-filter-03-toggle-low-stock-only-off-real-api-.png]
  FAIL only 1 low-stock row visible even if API returns mixed statuses (got 3)
  FAIL no Adequate or In Stock visible (got ["Low Stock","Adequate","In Stock"])
FAIL toggle low stock only ON with mixed-status API payload (client-side guard)  [.agent/evidence/low-stock-filter-04-toggle-low-stock-only-on-with-mixed-status-api-payload-client-side-guard-.png]
  ok   no uncaught page errors 
  ok   no HTTP>=500 from /api 
RESULT: FAIL (2 failed checks)
```

## GREEN
Command:
```bash
NODE_OPTIONS="" NODE_PATH=/tmp/pw/node_modules node .agent/e2e/low-stock-filter.mjs
```
Output:
```
  ok   initial inventory has 32 rows (got 32)
PASS open inventory page  [.agent/evidence/low-stock-filter-01-open-inventory-page.png]
  ok   4 rows visible (got 4)
  ok   all badges are Low Stock (got ["Low Stock","Low Stock","Low Stock","Low Stock"])
PASS toggle low stock only ON (real API)  [.agent/evidence/low-stock-filter-02-toggle-low-stock-only-on-real-api-.png]
  ok   all 32 rows restored (got 32)
PASS toggle low stock only OFF (real API)  [.agent/evidence/low-stock-filter-03-toggle-low-stock-only-off-real-api-.png]
  ok   only 1 low-stock row visible even if API returns mixed statuses (got 1)
  ok   no Adequate or In Stock visible (got ["Low Stock"])
PASS toggle low stock only ON with mixed-status API payload (client-side guard)  [.agent/evidence/low-stock-filter-04-toggle-low-stock-only-on-with-mixed-status-api-payload-client-side-guard-.png]
  ok   no uncaught page errors 
  ok   no HTTP>=500 from /api 
RESULT: PASS
```
