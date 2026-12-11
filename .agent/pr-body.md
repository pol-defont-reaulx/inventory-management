## Summary
Enforces the "Low stock only" filter on the client side in `client/src/views/Inventory.vue` (`filteredItems` computed property) by filtering to `getStockStatusKey(item) === 'lowStock'` whenever `lowStockOnly` is enabled. This guarantees that `Adequate` and `In Stock` items are never displayed while the filter is active, even if the API returns mixed statuses or a stale response.

## Acceptance criteria
- [x] CA1: When `lowStockOnly` is toggled ON on the Inventory page, `filteredItems` excludes all `adequate` and `inStock` items even if `items.value` contains mixed statuses (test: `.agent/e2e/low-stock-filter.mjs`).
- [x] CA2: When `lowStockOnly` is toggled OFF, all items returned by the API (including `Low Stock`, `Adequate`, and `In Stock`) are displayed, and search/warehouse/category filters continue to work as before (test: `.agent/e2e/low-stock-filter.mjs`, `tests/backend/test_inventory.py`).

## Tests (red -> green)
| Test | Red (before) | Green (after) |
|---|---|---|
| `.agent/e2e/low-stock-filter.mjs` (mixed-status payload) | `FAIL only 1 low-stock row visible ... (got 3)`; `["Low Stock","Adequate","In Stock"]` | `RESULT: PASS` (`["Low Stock"]`) |
Full suite: `50 passed, 0 failed`; lint (`ruff check server tests`): `ok`; build (`npm run build`): `ok`.

## E2E
Scenario `.agent/e2e/low-stock-filter.mjs`: `RESULT: PASS`. Evidence:
- `.agent/evidence/low-stock-filter-01-open-inventory-page.png`
- `.agent/evidence/low-stock-filter-02-toggle-low-stock-only-on-real-api-.png`
- `.agent/evidence/low-stock-filter-03-toggle-low-stock-only-off-real-api-.png`
- `.agent/evidence/low-stock-filter-04-toggle-low-stock-only-on-with-mixed-status-api-payload-client-side-guard-.png`

## Verifier
VERDICT: OK (calls: 1). Verified commit `bc844f972302f0e487bfb4590e6d115181e18f92`: all 50 backend tests, `ruff`, `npm run build`, 3/3 Playwright E2E runs, RED reproduction on `origin/main`, and mutation check passed with 0 findings.

## Risks and notes
- Client-side `getStockStatusKey(item) === 'lowStock'` (`quantity_on_hand <= reorder_point`) matches the backend `/api/inventory?low_stock=true` rule.
- No secrets detected in diff (`git diff origin/main...HEAD` pattern scan clean).
