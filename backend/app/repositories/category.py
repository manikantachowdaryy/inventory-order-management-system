from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate


def get_category_by_id(
    db: Session,
    category_id: int,
) -> Category | None:
    return (
        db.query(Category)
        .filter(Category.id == category_id)
        .first()
    )


def get_category_by_name(
    db: Session,
    name: str,
) -> Category | None:
    return (
        db.query(Category)
        .filter(Category.name == name)
        .first()
    )


def get_categories(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    search: str | None = None,
):
    query = db.query(Category)

    if search:
        query = query.filter(
            Category.name.ilike(f"%{search}%")
        )

    return (
        query
        .order_by(Category.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_category(
    db: Session,
    category_data: CategoryCreate,
) -> Category:
    category = Category(
        name=category_data.name,
        description=category_data.description,
        status=category_data.status,
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


def update_category(
    db: Session,
    category: Category,
    category_data: CategoryUpdate,
) -> Category:
    if category_data.name is not None:
        category.name = category_data.name

    if category_data.description is not None:
        category.description = category_data.description

    if category_data.status is not None:
        category.status = category_data.status

    db.commit()
    db.refresh(category)

    return category


def delete_category(
    db: Session,
    category: Category,
) -> None:
    db.delete(category)
    db.commit()