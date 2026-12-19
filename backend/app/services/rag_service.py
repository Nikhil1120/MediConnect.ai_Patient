from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk
from app.services.pdf_service import extract_text_from_pdf
from app.services.text_chunk_services import split_text_into_chunks
from app.services.embedding_service import generate_embedding
from app.models.document import Document

def process_document(db: Session, document):

    # Step 1: Extract text from the PDF
    extracted_text = extract_text_from_pdf(document.file_path)

    # Step 2: Split text into chunks
    chunks = split_text_into_chunks(
        extracted_text,
        chunk_size=1000,
        overlap=150
    )

    if not chunks:
        raise ValueError("No readable text found in the PDF")

    # Step 3: Generate an embedding for each chunk
    new_chunks = []

    for chunk in chunks:
        embedding = generate_embedding(chunk["content"])

        new_chunk = DocumentChunk(
            document_id=document.id,
            chunk_index=chunk["chunk_index"],
            content=chunk["content"],
            embedding=embedding
        )

        new_chunks.append(new_chunk)

    # Step 4: Replace any previously processed chunks
    try:
        db.query(DocumentChunk).filter(
            DocumentChunk.document_id == document.id
        ).delete(synchronize_session=False)

        db.add_all(new_chunks)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return len(new_chunks)


def search_relevant_chunks(
    db: Session,
    question: str,
    user_id: int,
    top_k: int=5
):
    question_embedding = generate_embedding(
        question,
        task_type="RETRIEVAL_QUERY"
    )

    distance = DocumentChunk.embedding.cosine_distance(
        question_embedding
    ).label("distance")

    results = (
        db.query(DocumentChunk, Document.title, distance)
        .join(
            Document,
            Document.id == DocumentChunk.document_id
        )
        .filter(
            Document.uploaded_by == user_id,
            Document.is_active.is_(True),
            DocumentChunk.embedding.isnot(None)
        )
        .order_by(distance)
        .limit(top_k)
        .all()
    )

    return [
        {
            "document_id": chunk.document_id,
            "document_title": title,
            "chunk_index": chunk.chunk_index,
            "content": chunk.content,
            "distance": float(chunk_distance)
        }
        for chunk, title, chunk_distance in results
    ]
