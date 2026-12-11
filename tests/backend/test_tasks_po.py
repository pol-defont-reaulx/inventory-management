"""Tests for tasks, purchase orders and monthly revenue endpoints."""
import main


def test_task_lifecycle(client):
    r = client.post("/api/tasks", json={"title": "Check stock", "priority": "high", "dueDate": "2025-10-08"})
    assert r.status_code == 201
    task = r.json()
    assert task["status"] == "pending"
    assert any(t["id"] == task["id"] for t in client.get("/api/tasks").json())

    assert client.patch(f"/api/tasks/{task['id']}").json()["status"] == "completed"
    assert client.patch(f"/api/tasks/{task['id']}").json()["status"] == "pending"

    assert client.delete(f"/api/tasks/{task['id']}").status_code == 200
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 404


def test_task_unknown_id_and_validation(client):
    assert client.patch("/api/tasks/nope").status_code == 404
    assert client.post("/api/tasks", json={"title": "", "dueDate": "2025-01-01"}).status_code == 422


def test_purchase_order_create_and_get(client):
    backlog = client.get("/api/backlog").json()
    target = next(b for b in backlog if not b["has_purchase_order"])
    body = {"backlog_item_id": target["id"], "supplier_name": "Acme", "quantity": 5,
            "unit_cost": 2.5, "expected_delivery_date": "2025-12-01"}
    r = client.post("/api/purchase-orders", json=body)
    assert r.status_code == 201
    assert r.json()["backlog_item_id"] == target["id"]
    assert client.get(f"/api/purchase-orders/{target['id']}").json()["supplier_name"] == "Acme"
    flagged = next(b for b in client.get("/api/backlog").json() if b["id"] == target["id"])
    assert flagged["has_purchase_order"] is True


def test_purchase_order_404s(client):
    assert client.get("/api/purchase-orders/nope").status_code == 404
    body = {"backlog_item_id": "nope", "supplier_name": "A", "quantity": 1,
            "unit_cost": 1, "expected_delivery_date": "2025-12-01"}
    assert client.post("/api/purchase-orders", json=body).status_code == 404


def test_monthly_revenue_matches_orders(client):
    rows = client.get("/api/orders/monthly-revenue").json()
    orders = client.get("/api/orders").json()
    assert round(sum(r["revenue"] for r in rows), 2) == round(sum(o["total_value"] for o in orders), 2)
    assert sum(r["order_count"] for r in rows) == len(orders)
    assert [r["month"] for r in rows] == sorted(r["month"] for r in rows)


def test_monthly_revenue_honors_filters(client):
    rows = client.get("/api/orders/monthly-revenue?status=Delivered").json()
    orders = client.get("/api/orders?status=Delivered").json()
    assert round(sum(r["revenue"] for r in rows), 2) == round(sum(o["total_value"] for o in orders), 2)


PO = {"supplier_name": "Acme", "quantity": 5, "unit_cost": 2.5, "expected_delivery_date": "2025-12-01"}


def _free_backlog_id(client):
    # Isolation fixture restores state, so an item without a PO always exists in sample data
    return next(b["id"] for b in client.get("/api/backlog").json() if not b["has_purchase_order"])


def test_po_rejects_bad_values(client):
    bid = _free_backlog_id(client)
    for bad in ({"quantity": 0}, {"quantity": -1}, {"unit_cost": 0}, {"unit_cost": -2},
                {"supplier_name": ""}, {"expected_delivery_date": "not-a-date"}):
        assert client.post("/api/purchase-orders", json={**PO, **bad, "backlog_item_id": bid}).status_code == 422


def test_po_duplicate_returns_409(client):
    body = {**PO, "backlog_item_id": _free_backlog_id(client)}
    assert client.post("/api/purchase-orders", json=body).status_code == 201
    assert client.post("/api/purchase-orders", json=body).status_code == 409


def test_task_validation(client):
    ok = {"title": "t", "priority": "low", "dueDate": "2025-10-08"}
    assert client.post("/api/tasks", json=ok).status_code == 201
    for bad in ({"title": "   "}, {"title": "x" * 201}, {"priority": "<b>"}, {"dueDate": "soon"}):
        assert client.post("/api/tasks", json={**ok, **bad}).status_code == 422


def test_tasks_newest_first(client):
    for title in ("first", "second"):
        client.post("/api/tasks", json={"title": title, "priority": "low", "dueDate": "2025-10-08"})
    titles = [t["title"] for t in client.get("/api/tasks").json()]
    assert titles == ["second", "first"]


def test_monthly_revenue_route_not_shadowed(client):
    assert client.get("/api/orders/monthly-revenue").status_code == 200


def test_monthly_revenue_hand_computed(client, monkeypatch):
    def o(d, status, v, wh="A"):
        return {"order_date": d, "status": status, "total_value": v, "warehouse": wh}
    monkeypatch.setattr(main, "orders", [
        o("2025-01-05T00:00:00", "Delivered", 100.0),
        o("2025-01-20T00:00:00", "Processing", 50.5),
        o("2025-02-01T00:00:00", "Delivered", 10.0, "B"),
    ])
    assert client.get("/api/orders/monthly-revenue").json() == [
        {"month": "2025-01", "revenue": 150.5, "order_count": 2},
        {"month": "2025-02", "revenue": 10.0, "order_count": 1},
    ]
    assert client.get("/api/orders/monthly-revenue?month=2025-01&status=Delivered").json() == [
        {"month": "2025-01", "revenue": 100.0, "order_count": 1}]
    assert client.get("/api/orders/monthly-revenue?warehouse=B").json() == [
        {"month": "2025-02", "revenue": 10.0, "order_count": 1}]
