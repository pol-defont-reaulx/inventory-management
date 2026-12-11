## Summary
Add a "low stock" filter across the API and Inventory UI:
- `GET /api/inventory` now accepts an optional `low_stock` boolean query parameter. When `low_stock=true`, it returns only items with `quantity_on_hand <= reorder_point` (reusing the existing `reorder_point` threshold field and fictitious inventory data), composable with `warehouse` and `category`.
- The Inventory page (`client/src/views/Inventory.vue`) adds a "Low stock only" toggle (`data-testid="low-stock-toggle"`) that passes `low_stock=true` via `client/src/api.js`.

## Acceptance criteria
- [x] CA1: `GET /api/inventory?low_stock=true` returns HTTP 200 with only items where `quantity_on_hand <= reorder_point` (test: `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_true`)
- [x] CA2: `GET /api/inventory` and `GET /api/inventory?low_stock=false` return HTTP 200 with all inventory items (test: `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_false`)
- [x] CA3: Boundary `quantity_on_hand == reorder_point` is included when `low_stock=true` (test: `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_boundary_equal`)
- [x] CA4: `GET /api/inventory?low_stock=true&warehouse=Tokyo&category=Actuators` returns only items matching all three criteria (test: `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_combined_filters`)
- [x] CA5: `GET /api/inventory?low_stock=invalid` returns HTTP 422 (test: `tests/backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_invalid_value`)
- [x] CA6: Inventory page shows a "Low stock only" toggle that queries `GET /api/inventory?low_stock=true` and filters the table, and restores all items when disabled (test: `.agent/e2e/low-stock.mjs`)

## Tests (red -> green)
| Test | Red (before) | Green (after) |
|---|---|---|
| `test_get_inventory_low_stock_true` | `AssertionError: assert 32 < 32` | passed |
| `test_get_inventory_low_stock_false` | passed (baseline parity) | passed |
| `test_get_inventory_low_stock_boundary_equal` | `AssertionError: assert ['eq-1', 'above-1'] == ['eq-1']` | passed |
| `test_get_inventory_low_stock_combined_filters` | `assert 55 <= 40` | passed |
| `test_get_inventory_low_stock_invalid_value` | `assert 200 == 422` | passed |

Full suite: `45 passed` (`cd tests && python -m pytest -q`); lint: `ruff check server tests` (`All checks passed!`); build: `cd client && npm run build` (`✓ built in 550ms`).

## E2E
Scenario `.agent/e2e/low-stock.mjs`: `RESULT: PASS`.
Evidence:
- `.agent/evidence/low-stock-01-open-inventory-page.png`
- `.agent/evidence/low-stock-02-enable-low-stock-only-toggle.png`
- `.agent/evidence/low-stock-03-disable-low-stock-only-toggle.png`

## Verifier
VERDICT: OK (calls: 1). Key evidence/findings:
- Independent verifier confirmed all 45 backend tests pass (including 3x determinism run on new tests), `ruff check server tests` and `npm run build` pass, RED reproduction on `origin/main` fails as expected, mutation check (`<=` -> `<`) fails `test_get_inventory_low_stock_boundary_equal`, live `curl` checks pass CA1–CA5, and Playwright E2E passes CA6 + neighboring pages smoke check. Findings: none.

## Risks and notes
- Reuses existing `reorder_point` field in `server/data/inventory.json` and `InventoryItem` model as the reorder threshold (`quantity_on_hand <= reorder_point`), consistent with `get_dashboard_summary` and `Inventory.vue`.
- Added `data-testid="low-stock-toggle"` on the checkbox input in `client/src/views/Inventory.vue` for stable E2E selection.
- Docker image build is handled by CI (not run locally in sandbox).
