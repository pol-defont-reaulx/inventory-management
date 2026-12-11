# TDD Log

## CA1 test_dashboard_summary_q4_includes_december
RED   cmd: cd tests && python -m pytest -q backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_q4_includes_december
      out: E assert 23 == 32 (1 failed)

## CA2 test_orders_q4_includes_december
RED   cmd: cd tests && python -m pytest -q backend/test_dashboard.py::TestDashboardEndpoints::test_orders_q4_includes_december
      out: AssertionError: assert {'100', '101', ...} == {'100', '101', ...} (Extra items in the right set: December order IDs) (1 failed)

## CA3 test_dashboard_summary_quarters_match_monthly_sums
RED   cmd: cd tests && python -m pytest -q backend/test_dashboard.py::TestDashboardEndpoints::test_dashboard_summary_quarters_match_monthly_sums
      out: AssertionError: Q4-2025 / E assert 23 == 32 (1 failed)

GREEN cmd: cd tests && python -m pytest -q backend/test_dashboard.py -k "q4 or quarters"
      out: 3 passed, 13 deselected in 0.11s
FULL  cmd: cd tests && python -m pytest -q
      out: 43 passed in 0.39s
