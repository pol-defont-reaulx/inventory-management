# Verification request
## Objective
Fix a bug in `server/main.py` where `QUARTER_MAP['Q4-2025']` omitted `'2025-12'`, causing `GET /api/dashboard/summary?month=Q4-2025` (and `GET /api/orders?month=Q4-2025`) to exclude December 2025 orders from `pending_orders` and `total_orders_value`. Added `'2025-12'` to `QUARTER_MAP['Q4-2025']` and regression tests in `tests/backend/test_dashboard.py`.

## Acceptance criteria
- CA1: `GET /api/dashboard/summary?month=Q4-2025` returns `pending_orders` equal to the sum of `pending_orders` for `2025-10`, `2025-11`, and `2025-12`, and `total_orders_value` equal (within `< 0.01`) to the sum of `total_orders_value` for `2025-10`, `2025-11`, and `2025-12`.
- CA2: `GET /api/orders?month=Q4-2025` returns the exact set of orders from `2025-10`, `2025-11`, and `2025-12`.
- CA3: Existing quarter filters (`Q1-2025`, `Q2-2025`, `Q3-2025`), single-month filters (`2025-12`, etc.), and unfiltered endpoints remain unchanged.

## Repository
- Repo: https://github.com/pol-defont-reaulx/inventory-management
- Branch: agent/q4-summary-december
- Commit: c328600652116ed16f3224b496a4434d5306737b
- Base: main

## Stack and setup
- Back end: server/ (FastAPI, port 8001) deps: server/requirements.txt
- Front end: client/ (Vue 3 + Vite, port 3000)

## Commands to replay
- Tests: cd tests && python -m pytest -q          (expected: 43 passed)
- New tests:
  - tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_q4_includes_december
  - tests/backend/test_dashboard.py::TestDashboardEndpoints::test_orders_q4_includes_december
  - tests/backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_quarters_match_monthly_sums
- Lint/build: ruff check server tests ; cd client && npm run build

## E2E journey (if UI touched)
Not applicable (backend API bugfix only; `client/` was not modified).

## Points of attention
- Reproduction steps: compare `GET /api/dashboard/summary?month=Q4-2025` against the sum of `2025-10`, `2025-11`, `2025-12`. Before the fix, `pending_orders` was 23 instead of 32.
- Known pre-existing failures: none.

## Round
Round 1 of 3
