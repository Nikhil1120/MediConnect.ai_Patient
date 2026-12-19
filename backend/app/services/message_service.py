from sqlalchemy.orm import Session

from app.models.message import Message


def create_message(
    db: Session,
    conversation_id: int,
    content: str,
    role: str
):
    new_message = Message(
        conversation_id=conversation_id,
        content=content,
        role=role
    )

    try:
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
    except Exception:
        db.rollback()
        raise

    return new_message


def get_conversation_messages(
    db: Session,
    conversation_id: int
):
    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc(), Message.id.asc())
        .all()
    )


def get_message_by_id(
    db: Session,
    message_id: int
):
    return (
        db.query(Message)
        .filter(Message.id == message_id)
        .first()
    )