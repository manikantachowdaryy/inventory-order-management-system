from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.payment import Payment


VALID_PAYMENT_STATUSES = {
    "pending",
    "paid",
    "failed",
    "refunded",
}


def create_payment(
    db: Session,
    order_id: int,
    payment_method: str,
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        return None, "Order not found"

    if order.status == "cancelled":
        return None, "Payment cannot be created for a cancelled order"

    if order.status == "delivered":
        return None, "Payment cannot be created for a delivered order"

    existing_payment = (
        db.query(Payment)
        .filter(Payment.order_id == order_id)
        .first()
    )

    if existing_payment:
        return None, "Payment already exists for this order"

    amount = Decimal(order.total_amount)

    if amount <= 0:
        return None, "Payment amount must be greater than zero"

    payment = Payment(
        order_id=order_id,
        amount=amount,
        payment_method=payment_method,
        status="paid",
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment, None


def get_payment_by_id(
    db: Session,
    payment_id: int,
):
    return (
        db.query(Payment)
        .filter(Payment.id == payment_id)
        .first()
    )


def get_payments(
    db: Session,
    customer_id: int | None = None,
    skip: int = 0,
    limit: int = 10,
):
    query = db.query(Payment)

    if customer_id is not None:
        query = (
            query
            .join(Order)
            .filter(Order.customer_id == customer_id)
        )

    return (
        query
        .order_by(Payment.payment_date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def refund_payment(
    db: Session,
    payment_id: int,
):
    payment = get_payment_by_id(db, payment_id)

    if not payment:
        return None, "Payment not found"

    if payment.status == "refunded":
        return None, "Payment has already been refunded"

    if payment.status != "paid":
        return None, "Only paid payments can be refunded"

    payment.status = "refunded"

    db.commit()
    db.refresh(payment)

    return payment, None