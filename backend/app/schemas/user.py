from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

class UserCreate(BaseModel):
    name:str=Field(min_length=2, max_length=50)
    email:EmailStr
    password:str = Field(min_length=8)
    
    
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    
    
    
class UserUpdate(BaseModel):
    name:str | None = Field(min_length=2, max_length=50)
    email: EmailStr | None = None

class UserProfileResponse(BaseModel):
   
    id: int
    name: str
    email: EmailStr
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class UserPasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)
    
