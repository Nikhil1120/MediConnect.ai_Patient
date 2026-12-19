from fastapi import FastAPI
from app.routers import home, health, auth, users, conversations,documents
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="MediConnect AI",
    description="AI-powered Healthcare Information Assistant",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(home.router)
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(conversations.router)
app.include_router(documents.router)
