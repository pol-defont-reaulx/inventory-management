"""Tests for /api/reports/* filters."""
import pytest

ENDPOINTS = ["/api/reports/quarterly", "/api/reports/monthly-trends"]


def _orders_total(client, qs=""):
    orders = client.get(f"/api/orders{qs}").json()
    return len(orders), round(sum(o["total_value"] for o in orders), 2)


def _report_totals(rows, count_key, rev_key):
    return sum(r[count_key] for r in rows), round(sum(r[rev_key] for r in rows), 2)


KEYS = {"/api/reports/quarterly": ("total_orders", "total_revenue"),
        "/api/reports/monthly-trends": ("order_count", "revenue")}


@pytest.mark.parametrize("path", ENDPOINTS)
def test_no_filter_totals_match_orders(client, path):
    rows = client.get(path).json()
    assert _report_totals(rows, *KEYS[path]) == _orders_total(client)


@pytest.mark.parametrize("path", ENDPOINTS)
def test_all_equals_no_filter(client, path):
    assert client.get(f"{path}?warehouse=all&category=all&status=all&month=all").json() == client.get(path).json()


@pytest.mark.parametrize("path", ENDPOINTS)
def test_filters_narrow_results(client, path):
    full = _report_totals(client.get(path).json(), *KEYS[path])
    for qs in ("?status=Delivered", "?warehouse=Tokyo", "?category=Sensors"):
        rows = client.get(path + qs).json()
        assert _report_totals(rows, *KEYS[path]) == _orders_total(client, qs)
        assert _report_totals(rows, *KEYS[path])[0] < full[0]


@pytest.mark.parametrize("path", ENDPOINTS)
def test_empty_result_is_empty_list(client, path):
    r = client.get(f"{path}?warehouse=Atlantis")
    assert r.status_code == 200 and r.json() == []


def test_quarter_month_filter(client):
    rows = client.get("/api/reports/quarterly?month=Q1-2025").json()
    assert [r["quarter"] for r in rows] == ["Q1-2025"]
    assert rows[0]["total_orders"] == _orders_total(client, "?month=Q1-2025")[0]
    months = client.get("/api/reports/monthly-trends?month=Q1-2025").json()
    assert {m["month"] for m in months} <= {"2025-01", "2025-02", "2025-03"}


def test_quarterly_shape_and_rates(client):
    for r in client.get("/api/reports/quarterly").json():
        assert {"quarter", "total_orders", "total_revenue", "delivered_orders",
                "avg_order_value", "fulfillment_rate"} <= r.keys()
        assert 0 <= r["fulfillment_rate"] <= 100


def test_monthly_trends_shape(client):
    rows = client.get("/api/reports/monthly-trends").json()
    assert rows and {"month", "order_count", "revenue", "delivered_count"} <= rows[0].keys()


def test_unknown_quarter_returns_empty(client):
    for path in ("/api/orders", "/api/orders/monthly-revenue", "/api/reports/quarterly", "/api/reports/monthly-trends"):
        assert client.get(f"{path}?month=Q5-2025").json() == []
    assert client.get("/api/dashboard/summary?month=Q5-2025").json()["total_orders_value"] == 0


def test_month_is_exact_not_substring(client):
    # 2025-1 must not match 2025-10..12
    assert client.get("/api/orders?month=2025-1").json() == []
    assert client.get("/api/orders?month=2025-10").json() != []


def test_quarterly_keeps_other_years(client, monkeypatch):
    import main

    def o(d, v):
        return {"order_date": d, "status": "Delivered", "total_value": v}
    monkeypatch.setattr(main, "orders", [o("2025-02-01T00:00:00", 10.0), o("2026-05-01T00:00:00", 20.0),
                                         o("bad", 5.0)])
    q = client.get("/api/reports/quarterly").json()
    assert [r["quarter"] for r in q] == ["Q1-2025", "Q2-2026"]
    m = client.get("/api/reports/monthly-trends").json()
    assert sum(r["total_revenue"] for r in q) == sum(r["revenue"] for r in m) == 30.0
    assert [r["quarter"] for r in client.get("/api/reports/quarterly?month=Q2-2026").json()] == ["Q2-2026"]
