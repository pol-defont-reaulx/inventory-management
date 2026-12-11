"""Contrat du filtre low_stock : quand il est actif, la réponse est triée par quantité croissante
(les articles les plus critiques en premier). Ignoré tant que le paramètre n'existe pas sur l'API."""
import pytest

from main import app


def _has_low_stock_param() -> bool:
    for route in app.routes:
        if getattr(route, "path", None) == "/api/inventory":
            return "low_stock" in {p.name for p in route.dependant.query_params}
    return False


@pytest.mark.skipif(not _has_low_stock_param(), reason="paramètre low_stock absent de /api/inventory")
def test_low_stock_sorted_by_quantity_ascending(client):
    data = client.get("/api/inventory?low_stock=true").json()
    quantities = [item["quantity_on_hand"] for item in data]
    assert quantities == sorted(quantities), f"attendu tri croissant, obtenu {quantities}"
