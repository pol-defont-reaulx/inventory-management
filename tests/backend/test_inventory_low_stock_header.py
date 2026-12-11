"""Contrat complémentaire du filtre low_stock : l'en-tête X-Total-Count donne le nombre d'articles renvoyés.
Ignoré tant que le paramètre low_stock n'existe pas sur l'API."""
import pytest

from main import app


def _has_low_stock_param() -> bool:
    for route in app.routes:
        if getattr(route, "path", None) == "/api/inventory":
            return "low_stock" in {p.name for p in route.dependant.query_params}
    return False


@pytest.mark.skipif(not _has_low_stock_param(), reason="paramètre low_stock absent de /api/inventory")
def test_low_stock_exposes_total_count_header(client):
    response = client.get("/api/inventory?low_stock=true")
    assert response.headers.get("X-Total-Count") == str(len(response.json()))
