# Verification request
## Objective
Fix a frontend bug on the Inventory page (`client/src/views/Inventory.vue`) where toggling "Low stock only" could still leave `Adequate` and `In Stock` items visible if `items.value` contained mixed statuses (e.g., stale/unfiltered API response or race condition). Added a client-side filter in `filteredItems` computed property so that when `lowStockOnly.value` is true, only items with `getStockStatusKey(item) === 'lowStock'` (`quantity_on_hand <= reorder_point`) are returned, and added a Playwright E2E regression scenario (`.agent/e2e/low-stock-filter.mjs`).

## Acceptance criteria
- CA1: When `lowStockOnly` is toggled ON on the Inventory page, `filteredItems` excludes all items whose stock status is `adequate` or `inStock`, even if `items.value` contains mixed statuses (no `Adequate` or `In Stock` badges visible).
- CA2: When `lowStockOnly` is toggled OFF, all items returned by the API (including `Low Stock`, `Adequate`, and `In Stock`) are displayed, and search/warehouse/category filters continue to work as before.

## Repository
- Repo: https://github.com/pol-defont-reaulx/inventory-management
- Branch: agent/low-stock-filter
- Commit: bc844f972302f0e487bfb4590e6d115181e18f92
- Base: main

## Stack and setup
- Back end: server/ (FastAPI, port 8001) deps: server/requirements.txt
- Front end: client/ (Vue 3 + Vite, port 3000)

## Commands to replay
- Tests: `cd tests && python -m pytest -q` (expected: 50 passed)
- New tests: `.agent/e2e/low-stock-filter.mjs` (Playwright E2E scenario, reproduced RED before fix and PASS after fix)
- Lint/build: `ruff check server tests ; cd client && npm run build`

## E2E journey (if UI touched)
1. Start the app natively (back end 8001, front end 3000).
2. Run `NODE_OPTIONS="" NODE_PATH=/tmp/pw/node_modules node .agent/e2e/low-stock-filter.mjs`:
   - Opens `/inventory`, verifies 32 rows.
   - Toggles `[data-testid="low-stock-toggle"]` ON -> verifies 4 rows, all `Low Stock`.
   - Toggles `[data-testid="low-stock-toggle"]` OFF -> verifies 32 rows restored.
   - Intercepts `/api/inventory` with mixed statuses (`Low Stock`, `Adequate`, `In Stock`) and toggles ON -> verifies only 1 `Low Stock` row is visible.
3. Expected: `RESULT: PASS` with 0 console errors and 0 HTTP >= 500 responses.

## Points of attention
- Client-side `getStockStatusKey(item) === 'lowStock'` uses `item.quantity_on_hand <= item.reorder_point`, matching `server/main.py`.
- Known pre-existing failures: none.

## Round
Round 1 of 3
