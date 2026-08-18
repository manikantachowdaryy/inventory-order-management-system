from sqlalchemy.orm import Session

from app.repositories.notification import create_notification


def process_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
):
    return create_notification(
        db=db,
        user_id=user_id,
        title=title,
        message=message,
    )