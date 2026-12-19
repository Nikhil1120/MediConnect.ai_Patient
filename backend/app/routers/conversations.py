from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.schemas.conversations import (
    ConversationCreate,
    ConversationResponse
)
from app.core.security import get_current_user
from app.services.conversation_service import (
    create_conversation,
    get_user_conversations,
    get_conversation_by_id
)
from app.schemas.messages import MessageCreate, MessageResponse
from app.models.conversation import Conversation
from app.services.message_service import (
    create_message,
    get_conversation_messages,
    get_message_by_id
)
from app.services.ai_service import generate_ai_response
from app.services.rag_service import (
    search_relevant_chunks,
)
from app.services.ai_service import generate_rag_response

router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)


@router.post(
    "/",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_conversation(
    conversation_data: ConversationCreate,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversation = create_conversation(
        db,
        current_user.id,
        conversation_data.title
    )

    return conversation


@router.get("/", response_model=list[ConversationResponse])
def list_conversations(
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversations = get_user_conversations(
        db,
        current_user.id
    )

    return conversations


@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_single_conversation(
    conversation_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return conversation


@router.post(
    "/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED
)
def add_message(
    conversation_id: int,
    message_data: MessageCreate,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    message = create_message(
        db=db,
        conversation_id=conversation_id,
        content=message_data.content,
        role="user"
    )

    return message


@router.get(
    "/{conversation_id}/messages",
    response_model=list[MessageResponse]
)
def list_messages(
    conversation_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = get_conversation_messages(
        db,
        conversation_id
    )

    return messages


@router.get(
    "/{conversation_id}/messages/{message_id}",
    response_model=MessageResponse
)
def get_single_message(
    conversation_id: int,
    message_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    message = get_message_by_id(db, message_id)

    if message is None or message.conversation_id != conversation_id:
        raise HTTPException(
            status_code=404,
            detail="Message not found"
        )

    return message


@router.post("/{conversation_id}/chat")
def chat_with_ai(
    conversation_id: int,
    message_data: MessageCreate,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    # 1. Verify conversation ownership
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    # 2. Save the latest user message
    user_message = create_message(
        db=db,
        conversation_id=conversation_id,
        content=message_data.content,
        role="user"
    )

    # 3. Retrieve conversation history
    messages = get_conversation_messages(
        db,
        conversation_id
    )

    # Keep the most recent 20 messages for now
    messages = messages[-20:]

    # 4. Generate Gemini response
    try:
        ai_answer = generate_ai_response(messages)

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI service is currently unavailable"
        )

    # 5. Save the assistant response
    assistant_message = create_message(
        db=db,
        conversation_id=conversation_id,
        content=ai_answer,
        role="assistant"
    )

    # 6. Return response
    return {
        "conversation_id": conversation_id,
        "user_message": user_message.content,
        "ai_response": assistant_message.content
    }
 

@router.post("/{conversation_id}/rag-chat")
def rag_chat(
    conversation_id: int,
    request: MessageCreate,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    # 1. Verify conversation ownership
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    try:
        # 2. Save patient question
        user_message = create_message(
            db=db,
            conversation_id=conversation_id,
            content=request.content,
            role="user"
        )

        # 3. Retrieve relevant document chunks
        retrieved_chunks = search_relevant_chunks(
            db=db,
            question=request.content,
            user_id=current_user.id,
            top_k=5
        )

        # 4. Generate AI response using retrieved context
        ai_answer = generate_rag_response(
            question=request.content,
            retrieved_chunks=retrieved_chunks
        )

        # 5. Save assistant response
        assistant_message = create_message(
            db=db,
            conversation_id=conversation_id,
            content=ai_answer,
            role="assistant"
        )

        # 6. Return properly serialized messages
        return {
            "conversation_id": conversation_id,

            "user_message": {
                "id": user_message.id,
                "content": user_message.content,
                "role": user_message.role,
                "conversation_id": user_message.conversation_id,
                "created_at": (
                    user_message.created_at.isoformat()
                    if user_message.created_at else None
                )
            },

            "ai_response": {
                "id": assistant_message.id,
                "content": assistant_message.content,
                "role": assistant_message.role,
                "conversation_id": assistant_message.conversation_id,
                "created_at": (
                    assistant_message.created_at.isoformat()
                    if assistant_message.created_at else None
                )
            },

            # Sources are available for internal use.
            # The patient frontend does not need to display them.
            "sources": [
                {
                    "document_id": chunk["document_id"],
                    "document_title": chunk["document_title"],
                    "chunk_index": chunk["chunk_index"]
                }
                for chunk in retrieved_chunks
            ]
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        print(f"RAG chat error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Failed to process RAG chat request"
        )
