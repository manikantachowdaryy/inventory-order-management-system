from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.repositories import review as review_repository
from app.schemas.review import (
    ReviewCreate,
    ReviewResponse,
    ReviewUpdate,
)


router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"],
)


def require_customer(current_user):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can manage reviews",
        )


@router.post(
    "",
    response_model=ReviewResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_customer(current_user)

    review, error = review_repository.create_review(
        db=db,
        customer_id=current_user.id,
        product_id=data.product_id,
        order_id=data.order_id,
        rating=data.rating,
        review_text=data.review,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    return review


@router.get(
    "/product/{product_id}",
    response_model=list[ReviewResponse],
)
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db),
):
    return review_repository.get_reviews_by_product(
        db=db,
        product_id=product_id,
    )


@router.get(
    "/{review_id}",
    response_model=ReviewResponse,
)
def get_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    review = review_repository.get_review_by_id(
        db=db,
        review_id=review_id,
    )

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found",
        )

    if (
        current_user.role == "customer"
        and review.customer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own review",
        )

    if current_user.role not in {"customer", "admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    return review


@router.put(
    "/{review_id}",
    response_model=ReviewResponse,
)
def update_review(
    review_id: int,
    data: ReviewUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_customer(current_user)

    review = review_repository.get_review_by_id(
        db=db,
        review_id=review_id,
    )

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found",
        )

    if review.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own review",
        )

    return review_repository.update_review(
        db=db,
        review=review,
        rating=data.rating,
        review_text=data.review,
    )


@router.delete(
    "/{review_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    review = review_repository.get_review_by_id(
        db=db,
        review_id=review_id,
    )

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found",
        )

    if current_user.role == "customer":
        if review.customer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete your own review",
            )
    elif current_user.role not in {"admin", "staff"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    review_repository.delete_review(
        db=db,
        review=review,
    )

    return None


@router.get(
    "/product/{product_id}/average",
)
def get_average_rating(
    product_id: int,
    db: Session = Depends(get_db),
):
    average_rating = review_repository.get_average_rating(
        db=db,
        product_id=product_id,
    )

    return {
        "product_id": product_id,
        "average_rating": average_rating,
    }