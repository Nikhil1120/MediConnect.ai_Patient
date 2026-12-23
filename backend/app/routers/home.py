from fastapi import APIRouter

router = APIRouter()


@router.get("api/home")
def home():
    return {
        "message": "Welcome to MediConnect AI"
    }
