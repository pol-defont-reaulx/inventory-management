# Verification request
## Objective
Add a "low stock" filter to the inventory management system: `GET /api/inventory` accepts an optional `low_stock=true` query parameter returning only items where `quantity_on_hand <= reorder_point`, and the Inventory page (`client/src/views/Inventory.vue`) adds a "Low stock only" toggle that queries the API with `low_stock=true`.

## Acceptance criteria
- CA1 (API happy path): `GET /api/inventory?low_stock=true` returns HTTP 200 and only inventory items where `quantity_on_hand <= reorder_point`.
- CA2 (API default & false): `GET /api/inventory` and `GET /api/inventory?low_stock=false` return HTTP 200 with all inventory items.
- CA3 (API boundary equality): An item with `quantity_on_hand == reorder_point` is included when `low_stock=true`.
- CA4 (API combined filters): `GET /api/inventory?low_stock=true&warehouse=Tokyo&category=Actuators` returns HTTP 200 with only items matching all three criteria.
- CA5 (API invalid value): `GET /api/inventory?low_stock=invalid` returns HTTP 422.
- CA6 (UI toggle): On the Inventory page, a "Low stock only" toggle (`[data-testid="low-stock-toggle"]`) is visible; enabling it triggers `GET /api/inventory?low_stock=true` and displays only low-stock items (`quantity_on_hand <= reorder_point`), and disabling it restores all items.

## Repository
- Repo: https://github.com/pol-defont-reaulx/inventory-management
- Branch: agent/low-stock-filter
- Commit: 892a5ef0e54cb6c25d7058e17bd67c4a586f1d59
- Base: main

## Stack and setup
- Back end: server/ (FastAPI, port 8001) deps: server/requirements.txt
- Front end: client/ (Vue 3 + Vite, port 3000)

## Commands to replay
- Tests: `cd tests && python -m pytest -q` (expected: 45 passed)
- New tests:
  - `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_true`
  - `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_false`
  - `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_boundary_equal`
  - `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_combined_filters`
  - `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_invalid_value`
- Lint/build: `ruff check server tests` ; `cd client && npm run build`

## E2E journey (if UI touched)
1. Start the app natively (back end 8001, front end 3000).
2. Open `http://127.0.0.1:3000` and click the `Inventory` navigation link.
3. Verify `[data-testid="low-stock-toggle"]` is visible and unchecked, and 32 rows are displayed.
4. Check `[data-testid="low-stock-toggle"]`, verify `GET /api/inventory?low_stock=true` returns 200 and 4 rows are displayed, each with `quantity_on_hand <= reorder_point` and `Low Stock` badge.
5. Uncheck `[data-testid="low-stock-toggle"]`, verify `GET /api/inventory` returns 200 and all 32 rows are restored.

## Points of attention
- Existing `reorder_point` field in `server/data/inventory.json` and `InventoryItem` model is used as the reorder threshold, matching `get_dashboard_summary` and `Inventory.vue` `lowStock` logic (`quantity_on_hand <= reorder_point`).
- Added `data-testid="low-stock-toggle"` on the checkbox input in `client/src/views/Inventory.vue` for stable E2E selection.
- Known pre-existing failures: none.

## Round
Round 1 of 3
