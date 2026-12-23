
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    home,
    health,
    auth,
    users,
    conversations,
    documents
)

app = FastAPI(
    title="MediConnect AI",
    description="AI-powered Healthcare Information Assistant",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://mediconnect-ai-patient.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register backend API routes
app.include_router(home.router)
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(conversations.router)
app.include_router(documents.router)

# React frontend build directory
FRONTEND_DIST = (
    Path(__file__).resolve().parents[2]
    / "frontend"
    / "dist"
)

# Serve React static assets
app.mount(
    "/assets",
    StaticFiles(directory=FRONTEND_DIST / "assets"),
    name="assets"
)


# Serve React application
@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    requested_file = (FRONTEND_DIST / full_path).resolve()

    if requested_file.is_relative_to(FRONTEND_DIST.resolve()):
        if requested_file.is_file():
            return FileResponse(requested_file)

    return FileResponse(FRONTEND_DIST / "index.html")
