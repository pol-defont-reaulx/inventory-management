"""
Tests for dashboard API endpoints.
"""


class TestDashboardEndpoints:
    """Test suite for dashboard-related endpoints."""

    def test_get_dashboard_summary(self, client):
        """Test getting dashboard summary."""
        response = client.get("/api/dashboard/summary")
        assert response.status_code == 200

        data = response.json()
        assert isinstance(data, dict)

        # Check required fields
        required_fields = [
            "total_inventory_value",
            "low_stock_items",
            "pending_orders",
            "total_backlog_items",
            "total_orders_value"
        ]

        for field in required_fields:
            assert field in data, f"Missing field: {field}"

    def test_dashboard_summary_data_types(self, client):
        """Test that dashboard summary has correct data types."""
        response = client.get("/api/dashboard/summary")
        data = response.json()

        assert isinstance(data["total_inventory_value"], (int, float))
        assert isinstance(data["low_stock_items"], int)
        assert isinstance(data["pending_orders"], int)
        assert isinstance(data["total_backlog_items"], int)
        assert isinstance(data["total_orders_value"], (int, float))

    def test_dashboard_summary_non_negative_values(self, client):
        """Test that dashboard summary values are non-negative."""
        response = client.get("/api/dashboard/summary")
        data = response.json()

        assert data["total_inventory_value"] >= 0
        assert data["low_stock_items"] >= 0
        assert data["pending_orders"] >= 0
        assert data["total_backlog_items"] >= 0
        assert data["total_orders_value"] >= 0

    def test_dashboard_summary_with_warehouse_filter(self, client):
        """Test dashboard summary with warehouse filter."""
        response = client.get("/api/dashboard/summary?warehouse=San Francisco")
        assert response.status_code == 200

        data = response.json()
        assert "total_inventory_value" in data
        assert "total_orders_value" in data

    def test_dashboard_summary_with_category_filter(self, client):
        """Test dashboard summary with category filter."""
        response = client.get("/api/dashboard/summary?category=Sensors")
        assert response.status_code == 200

        data = response.json()
        assert isinstance(data, dict)

    def test_dashboard_summary_with_status_filter(self, client):
        """Test dashboard summary with status filter."""
        response = client.get("/api/dashboard/summary?status=Processing")
        assert response.status_code == 200

        data = response.json()
        # Pending orders should reflect the filter
        assert "pending_orders" in data

    def test_dashboard_summary_with_month_filter(self, client):
        """Test dashboard summary with month filter."""
        response = client.get("/api/dashboard/summary?month=2025-01")
        assert response.status_code == 200

        data = response.json()
        assert isinstance(data, dict)

    def test_dashboard_summary_with_multiple_filters(self, client):
        """Test dashboard summary with multiple filters."""
        response = client.get(
            "/api/dashboard/summary?warehouse=London&category=Sensors&status=Delivered&month=2025-01"
        )
        assert response.status_code == 200

        data = response.json()
        assert isinstance(data, dict)
        # All required fields should still be present
        assert "total_inventory_value" in data
        assert "total_orders_value" in data

    def test_dashboard_summary_with_all_filters(self, client):
        """Test that 'all' filter values work correctly."""
        response = client.get(
            "/api/dashboard/summary?warehouse=all&category=all&status=all&month=all"
        )
        assert response.status_code == 200

        # Should return same as no filters
        response_no_filter = client.get("/api/dashboard/summary")
        assert response.json() == response_no_filter.json()

    def test_dashboard_summary_power_supplies_filter(self, client):
        """Test dashboard summary with Power Supplies category filter."""
        response = client.get("/api/dashboard/summary?category=Power Supplies")
        assert response.status_code == 200

        data = response.json()
        assert isinstance(data, dict)
        # Should have inventory value for Power Supplies items
        assert data["total_inventory_value"] >= 0

    def test_dashboard_pending_orders_calculation(self, client):
        """Test that pending orders are calculated correctly."""
        # Get all orders
        orders_response = client.get("/api/orders")
        all_orders = orders_response.json()

        # Count processing and backordered orders
        pending_count = sum(
            1 for order in all_orders
            if order["status"].lower() in ["processing", "backordered"]
        )

        # Get dashboard summary
        dashboard_response = client.get("/api/dashboard/summary")
        dashboard_data = dashboard_response.json()

        assert dashboard_data["pending_orders"] == pending_count

    def test_dashboard_low_stock_items_calculation(self, client):
        """Test that low stock items are calculated correctly."""
        # Get all inventory
        inventory_response = client.get("/api/inventory")
        all_inventory = inventory_response.json()

        # Count items at or below reorder point
        low_stock_count = sum(
            1 for item in all_inventory
            if item["quantity_on_hand"] <= item["reorder_point"]
        )

        # Get dashboard summary
        dashboard_response = client.get("/api/dashboard/summary")
        dashboard_data = dashboard_response.json()

        assert dashboard_data["low_stock_items"] == low_stock_count

    def test_dashboard_inventory_value_calculation(self, client):
        """Test that total inventory value is calculated correctly."""
        # Get all inventory
        inventory_response = client.get("/api/inventory")
        all_inventory = inventory_response.json()

        # Calculate total value
        expected_value = sum(
            item["quantity_on_hand"] * item["unit_cost"]
            for item in all_inventory
        )

        # Get dashboard summary
        dashboard_response = client.get("/api/dashboard/summary")
        dashboard_data = dashboard_response.json()

        # Allow small floating point differences
        assert abs(dashboard_data["total_inventory_value"] - expected_value) < 0.01

    def test_dashboard_summary_q4_includes_december(self, client):
        """Test that Q4-2025 dashboard summary equals the sum of Oct, Nov, and Dec 2025."""
        q4 = client.get("/api/dashboard/summary?month=Q4-2025").json()
        oct_data = client.get("/api/dashboard/summary?month=2025-10").json()
        nov_data = client.get("/api/dashboard/summary?month=2025-11").json()
        dec_data = client.get("/api/dashboard/summary?month=2025-12").json()

        expected_pending = (
            oct_data["pending_orders"]
            + nov_data["pending_orders"]
            + dec_data["pending_orders"]
        )
        expected_value = (
            oct_data["total_orders_value"]
            + nov_data["total_orders_value"]
            + dec_data["total_orders_value"]
        )

        assert q4["pending_orders"] == expected_pending
        assert abs(q4["total_orders_value"] - expected_value) < 0.01

    def test_orders_q4_includes_december(self, client):
        """Test that Q4-2025 orders endpoint includes October, November, and December orders."""
        q4_orders = client.get("/api/orders?month=Q4-2025").json()
        oct_orders = client.get("/api/orders?month=2025-10").json()
        nov_orders = client.get("/api/orders?month=2025-11").json()
        dec_orders = client.get("/api/orders?month=2025-12").json()

        expected_ids = {o["id"] for o in oct_orders + nov_orders + dec_orders}
        actual_ids = {o["id"] for o in q4_orders}

        assert len(dec_orders) > 0
        assert actual_ids == expected_ids

    def test_dashboard_summary_quarters_match_monthly_sums(self, client):
        """Test that every quarter Q1-Q4 matches the sum of its three months."""
        quarters = {
            "Q1-2025": ["2025-01", "2025-02", "2025-03"],
            "Q2-2025": ["2025-04", "2025-05", "2025-06"],
            "Q3-2025": ["2025-07", "2025-08", "2025-09"],
            "Q4-2025": ["2025-10", "2025-11", "2025-12"],
        }
        for quarter, months in quarters.items():
            q_data = client.get(f"/api/dashboard/summary?month={quarter}").json()
            m_data = [client.get(f"/api/dashboard/summary?month={m}").json() for m in months]
            assert q_data["pending_orders"] == sum(d["pending_orders"] for d in m_data), quarter
            assert abs(
                q_data["total_orders_value"] - sum(d["total_orders_value"] for d in m_data)
            ) < 0.01, quarter

