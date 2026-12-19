from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.schemas.user import UserUpdate, UserPasswordChange
from app.core.security import (
    get_current_user,
    verify_password,
    hash_password
)

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


# GET: Retrieve logged-in user's profile
@router.get("/me")
def get_profile(
    current_user: User=Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at
    }


# PUT: Update logged-in user's profile
@router.put("/me")
def update_profile(
    user_data: UserUpdate,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    update_data = user_data.model_dump(exclude_unset=True)
    
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide at least one field to update"
        )
    
    if "name" in update_data:
        if not update_data["name"]:
            raise HTTPException(
                status_code=400,
                detail="Name cannot be empty"
            )
        current_user.name = update_data["name"]
        
    if "email" in update_data:
        if not update_data["email"]:
            raise HTTPException(
                status_code=400,
                detail="Email cannot be empty"
            )

        existing_user = db.query(User).filter(
            User.email == str(update_data["email"]),
            User.id != current_user.id
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered"
            )
    
        current_user.email = str(update_data["email"])
    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully",
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email
    }


# PUT: Change logged-in user's password
@router.put("/me/password")
def change_password(
    password_data: UserPasswordChange,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    # Verify current password
    if not verify_password(
        password_data.current_password,
        current_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )

    # Prevent using the same password
    if password_data.current_password == password_data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password"
        )

    # Hash and save new password
    current_user.hashed_password = hash_password(
        password_data.new_password
    )

    db.commit()

    return {
        "message": "Password updated successfully"
    }
