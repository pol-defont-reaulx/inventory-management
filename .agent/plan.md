# Plan: Include December in Q4-2025 quarter filter

Situation: bugfix
Request: Bug: the dashboard summary for the fourth quarter looks too low. When I select "Q4-2025" as the period (GET /api/dashboard/summary?month=Q4-2025), the pending orders count and the total orders value do not include the orders placed in December, while selecting "2025-12" alone shows them. Steps to reproduce: 1) open the dashboard or call /api/dashboard/summary?month=Q4-2025; 2) compare with /api/dashboard/summary?month=2025-10, ?month=2025-11 and ?month=2025-12 added together. Expected: the Q4-2025 totals equal the sum of October, November and December. Actual: December is missing from the Q4-2025 totals. Please fix and open a PR.

## Context
- `server/main.py` defines `QUARTER_MAP` (lines 10-15) used by `filter_by_month(items, month)` (lines 17-31), which is called by both `GET /api/orders` and `GET /api/dashboard/summary`.
- Currently `QUARTER_MAP['Q4-2025']` is `['2025-10', '2025-11']`, omitting `'2025-12'`.
- Observed: `GET /api/dashboard/summary?month=Q4-2025` returns `pending_orders` and `total_orders_value` covering only October and November 2025, excluding December 2025 orders.
- Expected: `Q4-2025` includes `2025-10`, `2025-11`, and `2025-12`, so `GET /api/dashboard/summary?month=Q4-2025` equals the sum of those three months.
- Root cause: `'2025-12'` is missing from `QUARTER_MAP['Q4-2025']` in `server/main.py`.

## Acceptance criteria
- CA1: `GET /api/dashboard/summary?month=Q4-2025` returns `pending_orders` equal to the sum of `pending_orders` for `2025-10`, `2025-11`, and `2025-12`, and `total_orders_value` equal (within floating point tolerance `< 0.01`) to the sum of `total_orders_value` for `2025-10`, `2025-11`, and `2025-12`.
- CA2: `GET /api/orders?month=Q4-2025` returns the exact set of orders from `2025-10`, `2025-11`, and `2025-12` (including December orders).
- CA3: Existing quarter filters (`Q1-2025`, `Q2-2025`, `Q3-2025`), single-month filters (`2025-12`, etc.), and unfiltered dashboard/orders endpoints remain unchanged.

## Out of scope
- Frontend `client/` files (no changes needed; `FilterBar.vue` only lists individual months).
- `GET /api/reports/quarterly` (already includes `'2025-12'` in `Q4-2025`).

## Design / files to touch
- `server/main.py`: add `'2025-12'` to `QUARTER_MAP['Q4-2025']`.
- `tests/backend/test_dashboard.py`: add regression tests for `Q4-2025` dashboard summary (and orders) matching Oct + Nov + Dec.

## Test plan
| CA | Test (file::name) | Level (unit/API/e2e) |
|---|---|---|
| CA1 | `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_q4_includes_december` | API |
| CA2 | `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_orders_q4_includes_december` | API |
| CA3 | `tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_quarters_match_monthly_sums` | API |

## E2E needed?
no — backend API bugfix only; `client/` is not touched.

## Risks and assumptions
- Assumption: `total_orders_value` and `pending_orders` are purely additive across disjoint months (`2025-10`, `2025-11`, `2025-12`) because each order has a single `order_date`.
- Risk: `total_inventory_value` and `low_stock_items` are not month-filtered (they reflect current inventory), so only `pending_orders` and `total_orders_value` are summed across months.
