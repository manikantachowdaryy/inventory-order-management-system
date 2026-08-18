from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.inventory import Inventory
from app.models.order import Order, OrderItem
from app.models.product import Product


VALID_TRANSITIONS = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"shipped", "cancelled"},
    "shipped": {"delivered"},
    "delivered": set(),
    "cancelled": set(),
}


def create_order(
    db: Session,
    customer_id: int,
    items: list,
):
    if not items:
        return None, "Order must contain at least one item"

    product_ids = [item.product_id for item in items]

    if len(product_ids) != len(set(product_ids)):
        return None, "Duplicate products are not allowed in the same order"

    products = (
        db.query(Product)
        .filter(Product.id.in_(product_ids))
        .all()
    )

    products_by_id = {product.id: product for product in products}

    if len(products_by_id) != len(product_ids):
        return None, "One or more products were not found"

    order = Order(
        customer_id=customer_id,
        total_amount=Decimal("0.00"),
        status="pending",
    )

    total_amount = Decimal("0.00")
    order_items = []

    try:
        for item in items:
            product = products_by_id[item.product_id]

            if not product.status:
                return None, f"Product '{product.name}' is inactive"

            if item.quantity <= 0:
                return None, "Quantity must be greater than zero"

            inventory = (
                db.query(Inventory)
                .filter(Inventory.product_id == product.id)
                .first()
            )

            if not inventory:
                return None, f"Inventory not found for product '{product.name}'"

            if inventory.current_stock < item.quantity:
                return None, f"Insufficient stock for product '{product.name}'"

            unit_price = Decimal(product.price)
            subtotal = unit_price * item.quantity

            inventory.current_stock -= item.quantity
            product.stock_quantity = inventory.current_stock

            order_item = OrderItem(
                product_id=product.id,
                quantity=item.quantity,
                unit_price=unit_price,
                subtotal=subtotal,
            )

            order_items.append(order_item)
            total_amount += subtotal

        order.total_amount = total_amount
        order.items = order_items

        db.add(order)
        db.commit()
        db.refresh(order)

        return order, None

    except Exception:
        db.rollback()
        raise


def get_orders(
    db: Session,
    customer_id: int | None = None,
    skip: int = 0,
    limit: int = 10,
):
    query = db.query(Order)

    if customer_id is not None:
        query = query.filter(Order.customer_id == customer_id)

    return (
        query
        .order_by(Order.order_date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_order_by_id(
    db: Session,
    order_id: int,
):
    return (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )


def update_order_status(
    db: Session,
    order_id: int,
    new_status: str,
):
    order = get_order_by_id(db, order_id)

    if not order:
        return None, "Order not found"

    current_status = order.status

    allowed_statuses = VALID_TRANSITIONS.get(current_status, set())

    if new_status not in allowed_statuses:
        return (
            None,
            f"Invalid status transition from '{current_status}' to '{new_status}'",
        )

    order.status = new_status

    db.commit()
    db.refresh(order)

    return order, None


def cancel_order(
    db: Session,
    order_id: int,
):
    order = get_order_by_id(db, order_id)

    if not order:
        return None, "Order not found"

    if order.status not in {"pending", "confirmed"}:
        return (
            None,
            f"Order cannot be cancelled when status is '{order.status}'",
        )

    for item in order.items:
        inventory = (
            db.query(Inventory)
            .filter(Inventory.product_id == item.product_id)
            .first()
        )

        if inventory:
            inventory.current_stock += item.quantity

            product = (
                db.query(Product)
                .filter(Product.id == item.product_id)
                .first()
            )

            if product:
                product.stock_quantity = inventory.current_stock

    order.status = "cancelled"

    db.commit()
    db.refresh(order)

    return order, None