from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.category import Category
from app.models.inventory import Inventory
from app.models.order import Order
from app.models.payment import Payment
from app.models.product import Product
from app.models.user import User
from app.schemas.dashboard import DashboardResponse


router = APIRouter(
    prefix="/admin",
    tags=["Admin Dashboard"],
)


def require_admin(current_user):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin can access the dashboard",
        )


@router.get(
    "/dashboard",
    response_model=DashboardResponse,
)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin(current_user)

    total_users = db.query(func.count(User.id)).scalar() or 0

    total_products = db.query(func.count(Product.id)).scalar() or 0

    total_categories = db.query(func.count(Category.id)).scalar() or 0

    total_orders = db.query(func.count(Order.id)).scalar() or 0

    total_revenue = (
        db.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == "paid")
        .scalar()
        or Decimal("0.00")
    )

    pending_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status == "pending")
        .scalar()
        or 0
    )

    delivered_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status == "delivered")
        .scalar()
        or 0
    )

    total_payments = (
        db.query(func.count(Payment.id))
        .filter(Payment.status == "paid")
        .scalar()
        or 0
    )

    low_stock_products = (
        db.query(func.count(Inventory.id))
        .filter(
            Inventory.current_stock
            <= Inventory.minimum_stock_level
        )
        .scalar()
        or 0
    )

    return DashboardResponse(
        total_users=total_users,
        total_products=total_products,
        total_categories=total_categories,
        total_orders=total_orders,
        total_revenue=total_revenue,
        pending_orders=pending_orders,
        delivered_orders=delivered_orders,
        total_payments=total_payments,
        low_stock_products=low_stock_products,
    )