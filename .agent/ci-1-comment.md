CI iteration 1 fix:
- **Cause:** `ruff check .` failed on `PLC0415` (`import` should be at the top-level of a file) for `import main as server_main` inside `test_get_inventory_low_stock_boundary_equal` in `tests/backend/test_inventory.py`.
- **Fix:** Moved `import main as server_main` to the top of `tests/backend/test_inventory.py`.
- **Verification:** `ruff check .` (`All checks passed!`), `cd tests && python -m pytest -q` (`45 passed`), and `cd client && npm run build` (`✓ built in 540ms`).
