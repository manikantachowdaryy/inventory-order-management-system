from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.notifications import process_notification
from app.database import get_db
from app.repositories import inventory as inventory_repository
from app.schemas.inventory import (
    InventoryCreate,
    InventoryResponse,
    InventoryUpdate,
    StockUpdate,
)


router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"],
)


def check_staff_or_admin(current_user):
    if current_user.role not in ["admin", "staff"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin and staff can manage inventory",
        )


@router.post(
    "",
    response_model=InventoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_inventory(
    data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    inventory, error = inventory_repository.create_inventory(
        db=db,
        product_id=data.product_id,
        current_stock=data.current_stock,
        minimum_stock_level=data.minimum_stock_level,
        maximum_stock_level=data.maximum_stock_level,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    return inventory


@router.get(
    "",
    response_model=list[InventoryResponse],
)
def get_inventory(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    return inventory_repository.get_inventory(
        db=db,
        skip=skip,
        limit=limit,
    )


@router.get(
    "/low-stock",
    response_model=list[InventoryResponse],
)
def get_low_stock(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    return inventory_repository.get_low_stock(db)


@router.get(
    "/{product_id}",
    response_model=InventoryResponse,
)
def get_inventory_by_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    inventory = inventory_repository.get_inventory_by_product(
        db,
        product_id,
    )

    if not inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory not found",
        )

    return inventory


@router.put(
    "/{product_id}",
    response_model=InventoryResponse,
)
def update_inventory(
    product_id: int,
    data: InventoryUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    inventory, error = inventory_repository.update_inventory(
        db=db,
        product_id=product_id,
        minimum_stock_level=data.minimum_stock_level,
        maximum_stock_level=data.maximum_stock_level,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    return inventory


@router.post(
    "/{product_id}/add-stock",
    response_model=InventoryResponse,
)
def add_stock(
    product_id: int,
    data: StockUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    inventory, error = inventory_repository.add_stock(
        db=db,
        product_id=product_id,
        quantity=data.quantity,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    return inventory


@router.post(
    "/{product_id}/remove-stock",
    response_model=InventoryResponse,
)
def remove_stock(
    product_id: int,
    data: StockUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_staff_or_admin(current_user)

    inventory, error = inventory_repository.remove_stock(
        db=db,
        product_id=product_id,
        quantity=data.quantity,
    )

    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error,
        )

    # Send a low-stock notification when stock reaches
    # or falls below the minimum stock level.
    if inventory.current_stock <= inventory.minimum_stock_level:
        background_tasks.add_task(
            process_notification,
            db,
            current_user.id,
            "Low Stock Alert",
            (
                f"Product #{product_id} is low on stock. "
                f"Current stock: {inventory.current_stock}. "
                f"Minimum stock level: {inventory.minimum_stock_level}."
            ),
        )

    return inventory