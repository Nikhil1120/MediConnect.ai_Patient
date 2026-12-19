from pydantic import BaseModel, Field
from datetime import datetime


class ConversationCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)


class ConversationResponse(BaseModel):
    id: int
    title: str
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}
