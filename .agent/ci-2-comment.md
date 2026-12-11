CI iteration 2 fix:
- **Cause:** `origin/main` introduced `tests/backend/test_inventory_low_stock_order.py::test_low_stock_sorted_by_quantity_ascending`, which requires `GET /api/inventory?low_stock=true` to return items sorted by `quantity_on_hand` ascending.
- **Fix:** Merged `origin/main` into `agent/low-stock-filter` and updated `get_inventory` in `server/main.py` to sort `low_stock=true` results by `quantity_on_hand` ascending.
- **Verification:** `ruff check .` (`All checks passed!`), `cd tests && python -m pytest -q` (`46 passed in 0.37s`), and `cd client && npm run build` (`✓ built in 527ms`).
