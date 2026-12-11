# Plan: Low Stock Filter for Inventory
Situation: feature
Request: Add a "low stock" filter: the API endpoint listing inventory items must accept an optional `low_stock=true` query parameter returning only items whose quantity is at or below their reorder threshold (define a sensible threshold field if none exists, with fictitious data), and the inventory page in the UI must get a "Low stock only" toggle using it. Open a pull request when done.

## Context
- `server/main.py` defines `InventoryItem` with `quantity_on_hand: int` and `reorder_point: int`, and `GET /api/inventory` currently accepts `warehouse` and `category` query parameters.
- `server/data/inventory.json` already contains 32 fictitious inventory items with `quantity_on_hand` and `reorder_point` (4 items are at or below `reorder_point`).
- `client/src/api.js` implements `api.getInventory(filters)` and `client/src/views/Inventory.vue` renders the inventory table with search and global `warehouse`/`category` filters.
- `client/src/locales/en.js` and `client/src/locales/ja.js` provide UI translations.

## Acceptance criteria
- CA1 (API happy path): `GET /api/inventory?low_stock=true` returns HTTP 200 and only inventory items where `quantity_on_hand <= reorder_point`.
- CA2 (API default & false): `GET /api/inventory` and `GET /api/inventory?low_stock=false` return HTTP 200 with all inventory items (unfiltered by stock level).
- CA3 (API boundary equality): An item with `quantity_on_hand == reorder_point` is included when `low_stock=true`.
- CA4 (API combined filters): `GET /api/inventory?low_stock=true&warehouse=Tokyo&category=Actuators` returns HTTP 200 with only items matching all three criteria.
- CA5 (API invalid value): `GET /api/inventory?low_stock=invalid` returns HTTP 422 (FastAPI boolean validation error).
- CA6 (UI toggle): On the Inventory page, a "Low stock only" toggle is visible; enabling it triggers `GET /api/inventory?low_stock=true` and displays only low-stock items (matching `quantity_on_hand <= reorder_point`), and disabling it restores all items.

## Out of scope
- Adding `low_stock` query parameter to `/api/orders` or `/api/dashboard/summary`.
- Modifying `server/data/inventory.json` schema (existing `reorder_point` field already serves as the reorder threshold).

## Design / files to touch
- `server/main.py`: Add `low_stock: Optional[bool] = None` parameter to `get_inventory()` and filter `quantity_on_hand <= reorder_point` when `low_stock` is `True`.
- `tests/backend/test_inventory.py`: Add API tests covering CA1–CA5.
- `client/src/api.js`: Pass `low_stock=true` query param in `api.getInventory(filters)` when `filters.low_stock` is truthy.
- `client/src/views/Inventory.vue`: Add `lowStockOnly` ref, "Low stock only" toggle control in `.card-header`, and watch `lowStockOnly` to reload inventory via `api.getInventory`.
- `client/src/locales/en.js`, `client/src/locales/ja.js`: Add `inventory.lowStockOnly` translation key.
- `README.md`: Document `low_stock` query param on `GET /api/inventory` if appropriate.

## Test plan
| CA | Test (file::name) | Level (unit/API/e2e) |
|---|---|---|
| CA1 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_true` | API |
| CA2 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_false` | API |
| CA3 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_boundary_equal` | API |
| CA4 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_combined_filters` | API |
| CA5 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_invalid_value` | API |
| CA6 | `/tmp/e2e-low-stock.mjs` (Playwright against `http://localhost:3000`) | e2e |

## E2E needed?
yes (client/ changes) — scenario: Open `http://localhost:3000`, navigate to Inventory view, verify initial SKU count > low-stock count, toggle "Low stock only" on, verify network request includes `low_stock=true` and only low-stock rows are shown, capture screenshot, toggle off and verify full list returns.

## Risks and assumptions
- Assumption: `reorder_point` in `server/data/inventory.json` is the intended reorder threshold field, and `quantity_on_hand <= reorder_point` ("at or below") is consistent with the existing `get_dashboard_summary` and `Inventory.vue` `lowStock` status logic.
- Assumption: Sending `low_stock=true` only when toggled on (and omitting when off) keeps existing callers backward-compatible.
