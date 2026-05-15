import django
import pytest


def pytest_configure():
    django.setup()


@pytest.fixture
def api_client():
    from rest_framework.test import APIClient
    return APIClient()


@pytest.fixture
def user(db, django_user_model):
    return django_user_model.objects.create_user(
        email="customer@example.com", password="testpass123",
    )


@pytest.fixture
def staff(db, django_user_model):
    return django_user_model.objects.create_superuser(
        email="admin@example.com", password="adminpass123",
    )
