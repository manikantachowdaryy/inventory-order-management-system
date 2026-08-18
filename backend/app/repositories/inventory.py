from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.inventory import Inventory
from app.models.product import Product


def create_inventory(
    db: Session,
    product_id: int,
    current_stock: int,
    minimum_stock_level: int,
    maximum_stock_level: int,
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        return None, "Product not found"

    if current_stock < 0:
        return None, "Stock quantity cannot be negative"

    if minimum_stock_level < 0:
        return None, "Minimum stock level cannot be negative"

    if maximum_stock_level <= 0:
        return None, "Maximum stock level must be greater than zero"

    if minimum_stock_level > maximum_stock_level:
        return None, "Minimum stock level cannot be greater than maximum stock level"

    existing_inventory = (
        db.query(Inventory)
        .filter(Inventory.product_id == product_id)
        .first()
    )

    if existing_inventory:
        return None, "Inventory already exists for this product"

    inventory = Inventory(
        product_id=product_id,
        current_stock=current_stock,
        minimum_stock_level=minimum_stock_level,
        maximum_stock_level=maximum_stock_level,
    )

    product.stock_quantity = current_stock

    db.add(inventory)
    db.commit()
    db.refresh(inventory)

    return inventory, None


def get_inventory(db: Session, skip: int = 0, limit: int = 10):
    return (
        db.query(Inventory)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_inventory_by_product(db: Session, product_id: int):
    return (
        db.query(Inventory)
        .filter(Inventory.product_id == product_id)
        .first()
    )


def update_inventory(
    db: Session,
    product_id: int,
    minimum_stock_level: int | None = None,
    maximum_stock_level: int | None = None,
):
    inventory = get_inventory_by_product(db, product_id)

    if not inventory:
        return None, "Inventory not found"

    new_minimum = (
        minimum_stock_level
        if minimum_stock_level is not None
        else inventory.minimum_stock_level
    )

    new_maximum = (
        maximum_stock_level
        if maximum_stock_level is not None
        else inventory.maximum_stock_level
    )

    if new_minimum < 0:
        return None, "Minimum stock level cannot be negative"

    if new_maximum <= 0:
        return None, "Maximum stock level must be greater than zero"

    if new_minimum > new_maximum:
        return None, "Minimum stock level cannot be greater than maximum stock level"

    if inventory.current_stock > new_maximum:
        return None, "Maximum stock level cannot be less than current stock"

    inventory.minimum_stock_level = new_minimum
    inventory.maximum_stock_level = new_maximum
    inventory.last_updated = datetime.now(timezone.utc)

    db.commit()
    db.refresh(inventory)

    return inventory, None


def add_stock(db: Session, product_id: int, quantity: int):
    inventory = get_inventory_by_product(db, product_id)

    if not inventory:
        return None, "Inventory not found"

    if quantity <= 0:
        return None, "Quantity must be greater than zero"

    new_stock = inventory.current_stock + quantity

    if new_stock > inventory.maximum_stock_level:
        return None, "Stock quantity cannot exceed maximum stock level"

    inventory.current_stock = new_stock
    inventory.last_updated = datetime.now(timezone.utc)

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if product:
        product.stock_quantity = new_stock

    db.commit()
    db.refresh(inventory)

    return inventory, None


def remove_stock(db: Session, product_id: int, quantity: int):
    inventory = get_inventory_by_product(db, product_id)

    if not inventory:
        return None, "Inventory not found"

    if quantity <= 0:
        return None, "Quantity must be greater than zero"

    if quantity > inventory.current_stock:
        return None, "Stock quantity cannot become negative"

    inventory.current_stock -= quantity
    inventory.last_updated = datetime.now(timezone.utc)

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if product:
        product.stock_quantity = inventory.current_stock

    db.commit()
    db.refresh(inventory)

    return inventory, None


def get_low_stock(db: Session):
    return (
        db.query(Inventory)
        .filter(
            Inventory.current_stock <= Inventory.minimum_stock_level
        )
        .all()
    )