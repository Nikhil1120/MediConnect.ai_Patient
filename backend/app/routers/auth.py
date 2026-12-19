from fastapi import APIRouter,Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.user import UserCreate, LoginRequest, Token
from app.services.auth_service import create_user, login_user
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(
    user:UserCreate,
    db: Session = Depends(get_db)
):
    new_user = create_user(db, user)
    
    if new_user is None:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )
        
    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email
        
    }
    
    
@router.post("/login", response_model=Token)
def login(
    user_data: LoginRequest,
    db: Session=Depends(get_db)
):
    access_token = login_user(
        db,
        user_data.email,
        user_data.password
    )

    if access_token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me")
def get_my_profile(
    current_user: User=Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "is_active": current_user.is_active
    }
