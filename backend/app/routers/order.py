from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.notifications import process_notification
from app.database import get_db
from app.repositories import order as order_repository
from app.schemas.order import OrderCreate, OrderResponse


router = APIRouter(
    prefix="/orders",
    tags=["Orders"],
)


def require_customer(current_user):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can perform this action",
        )


def require_admin_or_staff(current_user):
    if current_user.role not in {"admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin and staff can perform this action",
        )


@router.post(
    "",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    data: OrderCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_customer(current_user)

    order, error = order_repository.create_order(
        db=db,
        customer_id=current_user.id,
        items=data.items,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    background_tasks.add_task(
        process_notification,
        db,
        current_user.id,
        "Order Created",
        f"Your order #{order.id} has been created successfully.",
    )

    return order


@router.get(
    "",
    response_model=list[OrderResponse],
)
def get_orders(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role == "customer":
        return order_repository.get_orders(
            db=db,
            customer_id=current_user.id,
            skip=skip,
            limit=limit,
        )

    require_admin_or_staff(current_user)

    return order_repository.get_orders(
        db=db,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/{order_id}",
    response_model=OrderResponse,
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    order = order_repository.get_order_by_id(
        db=db,
        order_id=order_id,
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    if (
        current_user.role == "customer"
        and order.customer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own orders",
        )

    if current_user.role not in {"customer", "admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    return order


@router.put(
    "/{order_id}/confirm",
    response_model=OrderResponse,
)
def confirm_order(
    order_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_staff(current_user)

    order, error = order_repository.update_order_status(
        db=db,
        order_id=order_id,
        new_status="confirmed",
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    background_tasks.add_task(
        process_notification,
        db,
        order.customer_id,
        "Order Confirmed",
        f"Your order #{order.id} has been confirmed.",
    )

    return order


@router.put(
    "/{order_id}/ship",
    response_model=OrderResponse,
)
def ship_order(
    order_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_staff(current_user)

    order, error = order_repository.update_order_status(
        db=db,
        order_id=order_id,
        new_status="shipped",
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    background_tasks.add_task(
        process_notification,
        db,
        order.customer_id,
        "Order Shipped",
        f"Your order #{order.id} has been shipped.",
    )

    return order


@router.put(
    "/{order_id}/deliver",
    response_model=OrderResponse,
)
def deliver_order(
    order_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_staff(current_user)

    order, error = order_repository.update_order_status(
        db=db,
        order_id=order_id,
        new_status="delivered",
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    background_tasks.add_task(
        process_notification,
        db,
        order.customer_id,
        "Order Delivered",
        f"Your order #{order.id} has been delivered.",
    )

    return order


@router.put(
    "/{order_id}/cancel",
    response_model=OrderResponse,
)
def cancel_order(
    order_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    order = order_repository.get_order_by_id(
        db=db,
        order_id=order_id,
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    if current_user.role == "customer":
        if order.customer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only cancel your own orders",
            )
    elif current_user.role not in {"admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    cancelled_order, error = order_repository.cancel_order(
        db=db,
        order_id=order_id,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    background_tasks.add_task(
        process_notification,
        db,
        cancelled_order.customer_id,
        "Order Cancelled",
        f"Your order #{cancelled_order.id} has been cancelled.",
    )

    return cancelled_order