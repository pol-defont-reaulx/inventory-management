# TDD Log

## CA1-CA5 Backend low_stock filter (`tests/backend/test_inventory.py`)

RED   cmd: `cd tests && python -m pytest -q backend/test_inventory.py`
      out:
```
backend/test_inventory.py ..........F.FFF                                [100%]
FAILED backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_true - AssertionError: assert 32 < 32
FAILED backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_boundary_equal - AssertionError: assert ['eq-1', 'above-1'] == ['eq-1']
FAILED backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_combined_filters - AssertionError: assert 55 <= 40
FAILED backend/test_inventory.py::TestInventoryEndpoints::test_get_inventory_low_stock_invalid_value - AssertionError: assert 200 == 422
4 failed, 11 passed in 0.22s
```

GREEN cmd: `cd tests && python -m pytest -q backend/test_inventory.py`
      out: `15 passed in 0.14s`
FULL  cmd: `cd tests && python -m pytest -q`
      out: `45 passed in 0.35s`
