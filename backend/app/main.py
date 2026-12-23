from pathlib import Path
from fastapi.responses import FileResponse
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

FRONTEND_DIST = (
    Path(__file__).resolve().parents[2]
    / "frontend"
    / "dist"
)


@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    requested_file = (FRONTEND_DIST / full_path).resolve()

    # Prevent accessing files outside the frontend directory
    if requested_file.is_relative_to(FRONTEND_DIST.resolve()):
        if requested_file.is_file():
            return FileResponse(requested_file)

    # Return React app for client-side routes
    return FileResponse(FRONTEND_DIST / "index.html")
