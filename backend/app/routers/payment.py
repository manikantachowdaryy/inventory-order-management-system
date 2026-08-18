from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.notifications import process_notification
from app.database import get_db
from app.repositories import payment as payment_repository
from app.schemas.payment import PaymentCreate, PaymentResponse


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


@router.post(
    "",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment(
    data: PaymentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    payment, error = payment_repository.create_payment(
        db=db,
        order_id=data.order_id,
        payment_method=data.payment_method,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    if (
        current_user.role == "customer"
        and payment.order.customer_id != current_user.id
    ):
        db.delete(payment)
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only make payments for your own orders",
        )

    if current_user.role not in {"customer", "admin", "staff"}:
        db.delete(payment)
        db.commit()

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    background_tasks.add_task(
        process_notification,
        db,
        payment.order.customer_id,
        "Payment Completed",
        f"Payment for order #{payment.order_id} has been completed successfully.",
    )

    return payment


@router.get(
    "",
    response_model=list[PaymentResponse],
)
def get_payments(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role == "customer":
        return payment_repository.get_payments(
            db=db,
            customer_id=current_user.id,
            skip=skip,
            limit=limit,
        )

    if current_user.role in {"admin", "staff"}:
        return payment_repository.get_payments(
            db=db,
            skip=skip,
            limit=limit,
        )

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied",
    )


@router.get(
    "/{payment_id}",
    response_model=PaymentResponse,
)
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    payment = payment_repository.get_payment_by_id(
        db=db,
        payment_id=payment_id,
    )

    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )

    if current_user.role == "customer":
        if payment.order.customer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view your own payment",
            )
    elif current_user.role not in {"admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    return payment


@router.post(
    "/{payment_id}/refund",
    response_model=PaymentResponse,
)
def refund_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role not in {"admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin and staff can refund payments",
        )

    payment, error = payment_repository.refund_payment(
        db=db,
        payment_id=payment_id,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    return payment