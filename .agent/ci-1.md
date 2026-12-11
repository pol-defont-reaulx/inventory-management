# CI Iteration 1 Diagnosis

- Failing command: `ruff check .` (job: `backend`)
- Error: `PLC0415 import should be at the top-level of a file` at `tests/backend/test_inventory.py:172:9` (`import main as server_main`)
- Suspected cause: `ruff.toml` was updated on `main` to enforce `PLC0415` (top-level imports), and `test_get_inventory_low_stock_boundary_equal` had an inline `import main as server_main`.

## Reproduced locally
```
$ ruff check .
PLC0415 `import` should be at the top-level of a file
   --> tests/backend/test_inventory.py:172:9
    |
170 |     def test_get_inventory_low_stock_boundary_equal(self, client, monkeypatch):
171 |         """Test item with quantity_on_hand == reorder_point is included when low_stock=true."""
172 |         import main as server_main
    |         ^^^^^^^^^^^^^^^^^^^^^^^^^^
    |
Found 1 error.
```
