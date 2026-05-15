"""Cart resolution & merge helpers."""
from __future__ import annotations

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework.request import Request

from .models import Cart, CartItem

User = get_user_model()
GUEST_HEADER = "X-Cart-Token"


def _ensure_session(request: Request) -> str:
    if not request.session.session_key:
        request.session.save()
    return request.session.session_key


def get_or_create_cart(request: Request) -> Cart:
    """Return the request's cart, creating it if needed.

    Logged-in users have a 1:1 cart. Guests get a session-keyed cart.
    """
    if request.user.is_authenticated:
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return cart

    session_key = _ensure_session(request)
    cart, _ = Cart.objects.get_or_create(user__isnull=True, session_key=session_key,
                                         defaults={"session_key": session_key})
    return cart


@transaction.atomic
def merge_guest_cart_into_user(request: Request, user) -> Cart | None:
    """Called after login: merge the anonymous session cart into the user's cart."""
    session_key = request.session.session_key
    if not session_key:
        return None
    guest = Cart.objects.filter(user__isnull=True, session_key=session_key).first()
    if not guest:
        return None
    user_cart, _ = Cart.objects.get_or_create(user=user)
    for item in guest.items.select_related("variant").all():
        target, created = CartItem.objects.get_or_create(
            cart=user_cart, variant=item.variant, defaults={"quantity": item.quantity},
        )
        if not created:
            target.quantity = min(target.quantity + item.quantity, item.variant.stock)
            target.save(update_fields=["quantity"])
    guest.delete()
    return user_cart
