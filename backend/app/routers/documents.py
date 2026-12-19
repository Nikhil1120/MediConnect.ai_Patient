from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.document import Document
from app.schemas.document import DocumentResponse, DocumentSearchRequest
from app.services.pdf_service import extract_text_from_pdf
from pathlib import Path
from app.services.text_chunk_services import split_text_into_chunks
from app.services.rag_service import process_document
from app.services.rag_service import search_relevant_chunks

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

UPLOAD_DIR = Path("uploads")
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile=File(...),
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    # 1. Validate file extension
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # 2. Read file and check size
    file_content = await file.read(MAX_FILE_SIZE + 1)

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB"
        )

    # 3. Verify PDF file signature
    if not file_content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    # 4. Create upload directory if it doesn't exist
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    # 5. Generate a unique filename
    unique_filename = f"{uuid4().hex}.pdf"
    file_path = UPLOAD_DIR / unique_filename

    # 6. Save PDF to the upload directory
    file_path.write_bytes(file_content)

    # 7. Store document metadata in PostgreSQL
    new_document = Document(
        title=Path(file.filename).stem,
        filename=file.filename,
        file_path=str(file_path),
        content_type="application/pdf",
        uploaded_by=current_user.id
    )

    try:
        db.add(new_document)
        db.commit()
        db.refresh(new_document)

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Failed to save document information"
        )

    return new_document


@router.get("/{document_id}/extract")
def extract_document_text(
    document_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.uploaded_by == current_user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    try:
        extracted_text = extract_text_from_pdf(document.file_path)

        return {
            "document_id": document.id,
            "title": document.title,
            "extracted_text": extracted_text
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="PDF file not found on server"
        )


@router.get("/{document_id}/chunks/preview")
def preview_document_chunks(
    document_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.uploaded_by == current_user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    try:
        extracted_text = extract_text_from_pdf(document.file_path)

        chunks = split_text_into_chunks(
            extracted_text,
            chunk_size=1000,
            overlap=150
        )

        return {
            "document_id": document.id,
            "title": document.title,
            "total_chunks": len(chunks),
            "chunks": chunks
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )


@router.post("/{document_id}/process")
def process_uploaded_document(
    document_id: int,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.uploaded_by == current_user.id,
            Document.is_active == True
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Active document not found"
        )

    try:
        total_chunks = process_document(db, document)

        return {
            "message": "Document processed successfully",
            "document_id": document.id,
            "total_chunks_stored": total_chunks
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Document processing failed"
        )
        
        
@router.post("/search")
def search_documents(
    request: DocumentSearchRequest,
    db: Session=Depends(get_db),
    current_user: User=Depends(get_current_user)
):
    results = search_relevant_chunks(
        db=db,
        question=request.question,
        user_id=current_user.id,
        top_k=5
    )

    return {
        "question": request.question,
        "total_results": len(results),
        "results": results
    }
