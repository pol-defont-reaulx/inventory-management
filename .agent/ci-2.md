# CI Iteration 2 Diagnosis

- Failing command: `cd tests && python -m pytest` (job: `backend`)
- Error: `FAILED backend/test_inventory_low_stock_order.py::test_low_stock_sorted_by_quantity_ascending - AssertionError: attendu tri croissant, obtenu [125, 45, 28, 75]`
- Suspected cause: `origin/main` added `tests/backend/test_inventory_low_stock_order.py` requiring `GET /api/inventory?low_stock=true` to return items sorted by `quantity_on_hand` ascending.

## Reproduced locally
```
$ git merge --no-edit origin/main && cd tests && python -m pytest
FAILED backend/test_inventory_low_stock_order.py::test_low_stock_sorted_by_quantity_ascending - AssertionError: attendu tri croissant, obtenu [125, 45, 28, 75]
1 failed, 45 passed in 0.39s
```
