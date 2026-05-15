import pytest

pytestmark = pytest.mark.django_db


def test_register_and_login(api_client):
    r = api_client.post("/api/v1/auth/register/", {
        "email": "new@example.com", "password": "Strong-Pass-123", "first_name": "New",
    }, format="json")
    assert r.status_code == 201

    r = api_client.post("/api/v1/auth/login/", {
        "email": "new@example.com", "password": "Strong-Pass-123",
    }, format="json")
    assert r.status_code == 200
    assert "access" in r.data
    assert r.data["user"]["email"] == "new@example.com"


def test_me_requires_auth(api_client):
    assert api_client.get("/api/v1/auth/me/").status_code == 401


def test_me_returns_profile(api_client, user):
    api_client.force_authenticate(user)
    r = api_client.get("/api/v1/auth/me/")
    assert r.status_code == 200
    assert r.data["email"] == user.email
