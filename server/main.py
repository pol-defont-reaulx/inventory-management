import os
import uuid
from datetime import date
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator
from mock_data import inventory_items, orders, demand_forecasts, backlog_items, spending_summary, monthly_spending, category_spending, recent_transactions, purchase_orders

app = FastAPI(title="Factory Inventory Management System")

# Id indexes built once; the mock data is never mutated in place.
inventory_by_id = {item["id"]: item for item in inventory_items}
orders_by_id = {order["id"]: order for order in orders}
backlog_by_id = {b["id"]: b for b in backlog_items}

def quarter_of(order_date: Optional[str]) -> Optional[str]:
    """'2025-05-03T..' -> 'Q2-2025'; None for a missing/invalid date"""
    key = (order_date or '')[:7]
    try:
        year, m = int(key[:4]), int(key[5:7])
    except ValueError:
        return None
    return f'Q{(m - 1) // 3 + 1}-{year}' if key[4:5] == '-' and 1 <= m <= 12 else None

def filter_by_month(items: list, month: Optional[str]) -> list:
    """Filter items by month (YYYY-MM) or quarter (Qn-YYYY) based on order_date; unknown values match nothing"""
    if not month or month == 'all':
        return items

    if month.startswith('Q'):
        return [item for item in items if quarter_of(item.get('order_date')) == month]
    return [item for item in items if (item.get('order_date') or '')[:7] == month]

def apply_filters(items: list, warehouse: Optional[str] = None, category: Optional[str] = None,
                 status: Optional[str] = None) -> list:
    """Apply common filters to a list of items"""
    wh = warehouse if warehouse and warehouse != 'all' else None
    cat = category.lower() if category and category != 'all' else None
    st = status.lower() if status and status != 'all' else None
    if not (wh or cat or st):
        return items

    return [
        item for item in items
        if (not wh or item.get('warehouse') == wh)
        and (not cat or item.get('category', '').lower() == cat)
        and (not st or item.get('status', '').lower() == st)
    ]

app.add_middleware(GZipMiddleware, minimum_size=1000)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class InventoryItem(BaseModel):
    id: str
    sku: str
    name: str
    category: str
    warehouse: str
    quantity_on_hand: int
    reorder_point: int
    unit_cost: float
    location: str
    last_updated: str

class Order(BaseModel):
    id: str
    order_number: str
    customer: str
    items: List[dict]
    status: str
    order_date: str
    expected_delivery: str
    total_value: float
    actual_delivery: Optional[str] = None
    warehouse: Optional[str] = None
    category: Optional[str] = None

class DemandForecast(BaseModel):
    id: str
    item_sku: str
    item_name: str
    current_demand: int
    forecasted_demand: int
    trend: str
    period: str

class BacklogItem(BaseModel):
    id: str
    order_id: str
    item_sku: str
    item_name: str
    quantity_needed: int
    quantity_available: int
    days_delayed: int
    priority: str
    has_purchase_order: Optional[bool] = False

class PurchaseOrder(BaseModel):
    id: str
    backlog_item_id: str
    supplier_name: str
    quantity: int
    unit_cost: float
    expected_delivery_date: str
    status: str
    created_date: str
    notes: Optional[str] = None

class CreatePurchaseOrderRequest(BaseModel):
    backlog_item_id: str
    supplier_name: str = Field(min_length=1, max_length=120)
    quantity: int = Field(gt=0)
    unit_cost: float = Field(gt=0)
    expected_delivery_date: date
    notes: Optional[str] = Field(default=None, max_length=1000)

class Task(BaseModel):
    id: str
    title: str
    priority: str
    dueDate: str
    status: str = "pending"

class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    priority: Literal["high", "medium", "low"] = "medium"  # used as a CSS class client-side
    dueDate: date

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, v):
        if not v.strip():
            raise ValueError("title must not be blank")
        return v

# Mutated by POST /api/purchase-orders; kept in sync with the purchase_orders list
po_by_backlog_id = {po["backlog_item_id"]: po for po in purchase_orders}

# Session-lifetime state, lost on restart (no database by design)
tasks: dict = {}

# API endpoints
@app.get("/")
def root():
    return {"message": "Factory Inventory Management System API", "version": "1.0.0"}

@app.get("/api/inventory", response_model=List[InventoryItem])
def get_inventory(
    warehouse: Optional[str] = None,
    category: Optional[str] = None
):
    """Get all inventory items with optional filtering"""
    return apply_filters(inventory_items, warehouse, category)

@app.get("/api/inventory/{item_id}", response_model=InventoryItem)
def get_inventory_item(item_id: str):
    """Get a specific inventory item"""
    item = inventory_by_id.get(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@app.get("/api/orders", response_model=List[Order])
def get_orders(
    warehouse: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    month: Optional[str] = None
):
    """Get all orders with optional filtering"""
    filtered_orders = apply_filters(orders, warehouse, category, status)
    filtered_orders = filter_by_month(filtered_orders, month)
    return filtered_orders

@app.get("/api/orders/monthly-revenue")
def get_orders_monthly_revenue(
    warehouse: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    month: Optional[str] = None
):
    """Revenue per YYYY-MM for orders matching the same filters as /api/orders"""
    totals = {}
    for order in filter_by_month(apply_filters(orders, warehouse, category, status), month):
        if quarter_of(order.get("order_date")):
            key = order["order_date"][:7]
            rev, cnt = totals.get(key, (0, 0))
            totals[key] = (rev + order.get("total_value", 0), cnt + 1)
    return [{"month": k, "revenue": round(v[0], 2), "order_count": v[1]} for k, v in sorted(totals.items())]

@app.get("/api/orders/{order_id}", response_model=Order)
def get_order(order_id: str):
    """Get a specific order"""
    order = orders_by_id.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@app.get("/api/demand", response_model=List[DemandForecast])
def get_demand_forecasts():
    """Get demand forecasts"""
    return demand_forecasts

@app.get("/api/backlog", response_model=List[BacklogItem])
def get_backlog():
    """Get backlog items with purchase order status"""
    # Add has_purchase_order flag to each backlog item
    result = []
    for item in backlog_items:
        item_dict = dict(item)
        # Check if this backlog item has a purchase order
        has_po = item["id"] in po_by_backlog_id
        item_dict["has_purchase_order"] = has_po
        result.append(item_dict)
    return result

@app.get("/api/tasks", response_model=List[Task])
def get_tasks():
    """List tasks, newest first"""
    return list(reversed(tasks.values()))

@app.post("/api/tasks", response_model=Task, status_code=201)
def create_task(req: CreateTaskRequest):
    task = Task(id=uuid.uuid4().hex, **req.model_dump(mode='json'))
    tasks[task.id] = task
    return task

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: str):
    if tasks.pop(task_id, None) is None:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found")
    return {"message": "Task deleted"}

@app.patch("/api/tasks/{task_id}", response_model=Task)
def toggle_task(task_id: str):
    """Toggle pending/completed"""
    task = tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found")
    task.status = "completed" if task.status == "pending" else "pending"
    return task

@app.post("/api/purchase-orders", response_model=PurchaseOrder, status_code=201)
def create_purchase_order(req: CreatePurchaseOrderRequest):
    if req.backlog_item_id not in backlog_by_id:
        raise HTTPException(status_code=404, detail="Backlog item not found")
    if req.backlog_item_id in po_by_backlog_id:
        raise HTTPException(status_code=409, detail="Purchase order already exists for this backlog item")
    po = {"id": f"PO-{uuid.uuid4().hex[:8]}", "status": "Pending",
          "created_date": date.today().isoformat(), **req.model_dump(mode="json")}
    purchase_orders.append(po)
    po_by_backlog_id[po["backlog_item_id"]] = po
    return po

@app.get("/api/purchase-orders/{backlog_item_id}", response_model=PurchaseOrder)
def get_purchase_order(backlog_item_id: str):
    po = po_by_backlog_id.get(backlog_item_id)
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    return po

@app.get("/api/dashboard/summary")
def get_dashboard_summary(
    warehouse: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    month: Optional[str] = None
):
    """Get summary statistics for dashboard with optional filtering"""
    # Filter inventory
    filtered_inventory = apply_filters(inventory_items, warehouse, category)

    # Filter orders
    filtered_orders = apply_filters(orders, warehouse, category, status)
    filtered_orders = filter_by_month(filtered_orders, month)

    total_inventory_value = sum(item["quantity_on_hand"] * item["unit_cost"] for item in filtered_inventory)
    low_stock_items = len([item for item in filtered_inventory if item["quantity_on_hand"] <= item["reorder_point"]])
    pending_orders = len([order for order in filtered_orders if order["status"] in ["Processing", "Backordered"]])
    total_backlog_items = len(backlog_items)

    return {
        "total_inventory_value": round(total_inventory_value, 2),
        "low_stock_items": low_stock_items,
        "pending_orders": pending_orders,
        "total_backlog_items": total_backlog_items,
        "total_orders_value": sum(order["total_value"] for order in filtered_orders)
    }

@app.get("/api/spending/summary")
def get_spending_summary():
    """Get spending summary statistics"""
    return spending_summary

@app.get("/api/spending/monthly")
def get_monthly_spending():
    """Get monthly spending breakdown"""
    return monthly_spending

@app.get("/api/spending/categories")
def get_category_spending():
    """Get spending by category"""
    return category_spending

@app.get("/api/spending/transactions")
def get_recent_transactions():
    """Get recent transactions"""
    return recent_transactions

@app.get("/api/reports/quarterly")
def get_quarterly_reports(
    warehouse: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    month: Optional[str] = None
):
    """Get quarterly performance reports (same filters as /api/orders)"""
    quarters = {}

    for order in filter_by_month(apply_filters(orders, warehouse, category, status), month):
        quarter = quarter_of(order.get('order_date'))
        if not quarter:
            continue

        data = quarters.setdefault(quarter, {
            'quarter': quarter,
            'total_orders': 0,
            'total_revenue': 0,
            'delivered_orders': 0,
        })
        data['total_orders'] += 1
        data['total_revenue'] += order.get('total_value', 0)
        if order.get('status') == 'Delivered':
            data['delivered_orders'] += 1

    for data in quarters.values():
        n = data['total_orders']  # always >= 1 here, entries are created per order
        data['avg_order_value'] = round(data['total_revenue'] / n, 2)
        data['fulfillment_rate'] = round(data['delivered_orders'] / n * 100, 1)

    return sorted(quarters.values(), key=lambda x: x['quarter'])

@app.get("/api/reports/monthly-trends")
def get_monthly_trends(
    warehouse: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    month: Optional[str] = None
):
    """Get month-over-month trends (same filters as /api/orders)"""
    months = {}

    for order in filter_by_month(apply_filters(orders, warehouse, category, status), month):
        if not quarter_of(order.get('order_date')):  # skip missing/invalid dates, as quarterly does
            continue
        key = order['order_date'][:7]

        data = months.setdefault(key, {'month': key, 'order_count': 0, 'revenue': 0, 'delivered_count': 0})
        data['order_count'] += 1
        data['revenue'] += order.get('total_value', 0)
        if order.get('status') == 'Delivered':
            data['delivered_count'] += 1

    return sorted(months.values(), key=lambda x: x['month'])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=os.environ.get("HOST", "127.0.0.1"), port=8001)
