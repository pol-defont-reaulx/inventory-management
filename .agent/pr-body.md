## Summary
Fixes a bug where `QUARTER_MAP['Q4-2025']` in `server/main.py` only contained `['2025-10', '2025-11']`, omitting `'2025-12'`.
As a result, `GET /api/dashboard/summary?month=Q4-2025` (and `GET /api/orders?month=Q4-2025`) excluded December 2025 orders from `pending_orders` and `total_orders_value`. Adding `'2025-12'` to `QUARTER_MAP['Q4-2025']` resolves the discrepancy.

## Acceptance criteria
- [x] CA1: `GET /api/dashboard/summary?month=Q4-2025` returns `pending_orders` and `total_orders_value` equal to the sum of `2025-10`, `2025-11`, and `2025-12` (test: `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_q4_includes_december`)
- [x] CA2: `GET /api/orders?month=Q4-2025` returns all orders from `2025-10`, `2025-11`, and `2025-12` (test: `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_orders_q4_includes_december`)
- [x] CA3: `Q1-2025` through `Q4-2025` and single-month filters remain consistent with monthly sums (test: `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_quarters_match_monthly_sums`)

## Tests (red -> green)
| Test | Red (before) | Green (after) |
|---|---|---|
| `test_dashboard_summary_q4_includes_december` | `E assert 23 == 32` | passed |
| `test_orders_q4_includes_december` | `AssertionError` (missing Dec order IDs) | passed |
| `test_dashboard_summary_quarters_match_monthly_sums` | `AssertionError: Q4-2025 / E assert 23 == 32` | passed |

Full suite: `43 passed, 0 failed`; lint (`ruff check server/main.py tests/backend/test_dashboard.py`): `All checks passed!`; build (`npm run build`): `✓ built in 534ms`.

## E2E
Not applicable (no UI change; `client/` was not modified).

## Verifier
VERDICT: OK (calls: 1). Key evidence/findings: Independent verifier checked out `c328600652116ed16f3224b496a4434d5306737b`, ran all 43 backend tests, verified the mutation check (3 failed on `origin/main`), verified live `curl` responses (`Q4-2025` `pending_orders=32`, `total_orders_value=10616129.04`, 62 orders), and passed `ruff check` and `npm run build` with 0 findings.

## Risks and notes
- `total_inventory_value` and `low_stock_items` are not month-filtered (they reflect current inventory), so only `pending_orders` and `total_orders_value` are additive across months.
