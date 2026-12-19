from pydantic import BaseModel, Field
from datetime import datetime


class DocumentResponse(BaseModel):
    id: int
    title: str
    filename: str
    content_type: str
    uploaded_by: int | None
    is_active: bool
    created_at: datetime
    question: str

    model_config = {"from_attributes": True}


class DocumentSearchRequest(BaseModel):
    question: str = Field(
        min_length=3,
        max_length=2000,
        description="Patient's question for searching hospital documents"
    )
