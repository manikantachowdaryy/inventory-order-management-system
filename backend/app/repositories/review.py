from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.order import Order, OrderItem
from app.models.review import Review


def create_review(
    db: Session,
    customer_id: int,
    product_id: int,
    order_id: int,
    rating: int,
    review_text: str,
):
    # Check that the order belongs to the customer.
    order = (
        db.query(Order)
        .filter(
            Order.id == order_id,
            Order.customer_id == customer_id,
        )
        .first()
    )

    if not order:
        return None, "Order not found or does not belong to the customer"

    # A review is allowed only after the order is delivered.
    if order.status != "delivered":
        return None, "You can review a product only after the order is delivered"

    # Check that the product was actually part of the order.
    order_item = (
        db.query(OrderItem)
        .filter(
            OrderItem.order_id == order_id,
            OrderItem.product_id == product_id,
        )
        .first()
    )

    if not order_item:
        return None, "You can only review products purchased in this order"

    # Prevent duplicate reviews.
    existing_review = (
        db.query(Review)
        .filter(
            Review.customer_id == customer_id,
            Review.product_id == product_id,
            Review.order_id == order_id,
        )
        .first()
    )

    if existing_review:
        return None, "You have already reviewed this product for this order"

    new_review = Review(
        customer_id=customer_id,
        product_id=product_id,
        order_id=order_id,
        rating=rating,
        review=review_text,
    )

    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    return new_review, None


def get_reviews_by_product(
    db: Session,
    product_id: int,
):
    return (
        db.query(Review)
        .filter(Review.product_id == product_id)
        .order_by(Review.created_at.desc())
        .all()
    )


def get_review_by_id(
    db: Session,
    review_id: int,
):
    return (
        db.query(Review)
        .filter(Review.id == review_id)
        .first()
    )


def update_review(
    db: Session,
    review: Review,
    rating: int | None = None,
    review_text: str | None = None,
):
    if rating is not None:
        review.rating = rating

    if review_text is not None:
        review.review = review_text

    db.commit()
    db.refresh(review)

    return review


def delete_review(
    db: Session,
    review: Review,
):
    db.delete(review)
    db.commit()


def get_average_rating(
    db: Session,
    product_id: int,
):
    average = (
        db.query(func.avg(Review.rating))
        .filter(Review.product_id == product_id)
        .scalar()
    )

    if average is None:
        return 0.0

    return round(float(average), 2)