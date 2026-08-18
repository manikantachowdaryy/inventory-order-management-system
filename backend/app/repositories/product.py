from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def get_product_by_id(
    db: Session,
    product_id: int,
) -> Product | None:
    return (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )


def get_product_by_sku(
    db: Session,
    sku: str,
) -> Product | None:
    return (
        db.query(Product)
        .filter(Product.sku == sku)
        .first()
    )


def get_products(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    search: str | None = None,
    category_id: int | None = None,
    min_price=None,
    max_price=None,
    status: bool | None = None,
):
    query = db.query(Product)

    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%")
        )

    if category_id is not None:
        query = query.filter(
            Product.category_id == category_id
        )

    if min_price is not None:
        query = query.filter(
            Product.price >= min_price
        )

    if max_price is not None:
        query = query.filter(
            Product.price <= max_price
        )

    if status is not None:
        query = query.filter(
            Product.status == status
        )

    return (
        query
        .order_by(Product.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_product(
    db: Session,
    product_data: ProductCreate,
) -> Product:
    product = Product(
        name=product_data.name,
        description=product_data.description,
        category_id=product_data.category_id,
        price=product_data.price,
        sku=product_data.sku,
        stock_quantity=product_data.stock_quantity,
        status=product_data.status,
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


def update_product(
    db: Session,
    product: Product,
    product_data: ProductUpdate,
) -> Product:
    update_data = product_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


def delete_product(
    db: Session,
    product: Product,
) -> None:
    db.delete(product)
    db.commit()