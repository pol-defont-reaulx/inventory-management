# Plan: Enforce low-stock-only filtering in Inventory.vue computed items
Situation: bugfix
Request: The low stock only filter in inventory page is not filtering low stocks items ("when I toggle the filter, the adequate and in stock are still visible")

## Context
- `server/main.py` (`GET /api/inventory?low_stock=true`) already filters `quantity_on_hand <= reorder_point` and returns 4 low-stock items out of 32.
- `client/src/views/Inventory.vue` (`filteredItems` computed property, lines 143-161) filters `items.value` by `searchQuery` and sorts by `STATUS_ORDER`, but does not filter by `lowStockOnly.value` on the client side. If the API response contains non-low-stock items (e.g., stale/unfiltered response or race condition), `Adequate` and `In Stock` rows remain visible when `lowStockOnly` is toggled on.

## Root cause
`filteredItems` in `client/src/views/Inventory.vue` relies solely on the backend response for `lowStockOnly` and does not filter out `adequate` and `inStock` items when `lowStockOnly.value` is `true`.

## Acceptance criteria
- CA1: When `lowStockOnly` is toggled ON on the Inventory page, `filteredItems` excludes all items whose stock status is `adequate` or `inStock`, even if `items.value` contains mixed statuses (no `Adequate` or `In Stock` badges visible).
- CA2: When `lowStockOnly` is toggled OFF, all items returned by the API (including `Low Stock`, `Adequate`, and `In Stock`) are displayed, and search/warehouse/category filters continue to work as before.

## Out of scope
- Changing the definition of low stock (`quantity_on_hand <= reorder_point`).
- Modifying backend `/api/inventory` filtering logic (already tested and passing).

## Design / files to touch
- `client/src/views/Inventory.vue`: In `filteredItems` computed property, filter by `getStockStatusKey(item) === 'lowStock'` when `lowStockOnly.value` is true.
- `.agent/e2e/low-stock-filter.mjs`: Playwright E2E scenario covering CA1 and CA2 (including mixed-status response regression check).

## Test plan
| CA | Test (file::name) | Level (unit/API/e2e) |
|---|---|---|
| CA1 | `.agent/e2e/low-stock-filter.mjs` (toggle ON with real API & mixed-status API response) | e2e |
| CA2 | `.agent/e2e/low-stock-filter.mjs` (toggle OFF restores all items) | e2e |
| CA1/CA2 | `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_*` | API |

## E2E needed? yes (client/ changes) — scenario: Navigate to `/inventory`, toggle "Low stock only" ON, verify only `Low Stock` items are visible (both against real API and against a mixed-status response), toggle OFF and verify all 32 items return.

## Risks and assumptions
- Assumes `getStockStatusKey(item) === 'lowStock'` (`quantity_on_hand <= reorder_point`) matches the backend `low_stock=true` definition.
