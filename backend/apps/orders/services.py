from decimal import Decimal

from django.db import transaction
from rest_framework.exceptions import ValidationError

from apps.cart.models import Cart
from apps.users.models import Address

from .models import Order, OrderItem, OrderStatusHistory

DEFAULT_SHIPPING_COST = Decimal("5.00")


@transaction.atomic
def place_order_from_cart(*, user, cart: Cart, address: Address, note: str = "") -> Order:
    """Create an order from the user's cart, decrement stock, clear the cart."""
    items = list(cart.items.select_related("variant__product"))
    if not items:
        raise ValidationError({"cart": "Cart is empty."})

    for item in items:
        if item.quantity > item.variant.stock:
            raise ValidationError({
                "stock": f"Not enough stock for {item.variant.product.name}.",
            })

    order = Order.objects.create(
        user=user,
        recipient=address.recipient,
        phone=address.phone,
        province=address.province,
        city=address.city,
        postal_code=address.postal_code,
        address_line1=address.line1,
        address_line2=address.line2,
        shipping_cost=DEFAULT_SHIPPING_COST,
        note=note,
    )

    for item in items:
        OrderItem.objects.create(
            order=order,
            variant=item.variant,
            product_name=item.variant.product.name,
            variant_name=item.variant.name,
            sku=item.variant.sku,
            unit_price=item.variant.price,
            quantity=item.quantity,
        )
        item.variant.stock -= item.quantity
        item.variant.save(update_fields=["stock"])

    order.recalc()
    order.save(update_fields=["subtotal", "total"])
    OrderStatusHistory.objects.create(order=order, status=order.status, changed_by=user)
    cart.items.all().delete()
    return order


@transaction.atomic
def transition_order_status(*, order: Order, new_status: str, actor=None, note: str = "") -> Order:
    if new_status not in dict(Order.Status.choices):
        raise ValidationError({"status": "Invalid status."})
    if order.status == new_status:
        return order

    if new_status == Order.Status.CANCELLED and order.status not in {
        Order.Status.PENDING, Order.Status.CONFIRMED, Order.Status.PROCESSING,
    }:
        raise ValidationError({"status": "Cannot cancel an order in its current state."})

    if new_status == Order.Status.CANCELLED:
        for item in order.items.select_related("variant"):
            item.variant.stock += item.quantity
            item.variant.save(update_fields=["stock"])

    order.status = new_status
    order.save(update_fields=["status", "updated_at"])
    OrderStatusHistory.objects.create(order=order, status=new_status, note=note, changed_by=actor)
    return order
