import os

from dotenv import load_dotenv
from langchain_postgres import PGVector

from app.langchain.document_loader import load_pdf, PDF_PATH
from app.langchain.text_splitter import split_documents
from app.langchain.embeddings import get_embedding_model

load_dotenv()

DATABASE_URL = os.getenv("VECTOR_DATABASE_URL")

COLLECTION_NAME = "mediconnect_hospital_docs"


def get_vector_store():

    if not DATABASE_URL:
        raise ValueError("VECTOR_DATABASE_URL is missing")

    embedding_model = get_embedding_model()

    vector_store = PGVector(
        embeddings=embedding_model,
        collection_name=COLLECTION_NAME,
        connection=DATABASE_URL,
        embedding_length=768,
        use_jsonb=True,
        create_extension=False
    )

    return vector_store


def store_documents():

    documents = load_pdf(PDF_PATH)

    chunks = split_documents(documents)

    vector_store = get_vector_store()

    vector_store.add_documents(chunks)

    print("Documents stored successfully!")

    print(f"Total pages: {len(documents)}")
    print(f"Total chunks stored: {len(chunks)}")


if __name__ == "__main__":

    store_documents()
