from sqlalchemy.orm import Session

from app.models.conversation import Conversation


def create_conversation(
    db: Session,
    user_id: int,
    title: str
):
    new_conversation = Conversation(
        user_id=user_id,
        title=title
    )

    try:
        db.add(new_conversation)
        db.commit()
        db.refresh(new_conversation)
    except Exception:
        db.rollback()
        raise

    return new_conversation


def get_user_conversations(
    db: Session,
    user_id: int
):
    return (
        db.query(Conversation)
        .filter(Conversation.user_id == user_id)
        .order_by(Conversation.created_at.desc())
        .all()
    )


def get_conversation_by_id(
    db: Session,
    conversation_id: int,
    user_id: int
):
    return (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id
        )
        .first()
    )
