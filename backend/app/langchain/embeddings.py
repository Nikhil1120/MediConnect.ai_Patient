from dotenv import load_dotenv
import os

from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.documents import Document

from app.langchain.document_loader import load_pdf, PDF_PATH
from app.langchain.text_splitter import split_documents

load_dotenv()


def get_embedding_model():

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GOOGLE_API_KEY is missing")

    embedding_model = GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=api_key,
        output_dimensionality=768
    )

    return embedding_model


def generate_embeddings(documents: list[Document]):

    embedding_model = get_embedding_model()

    texts = [
        document.page_content
        for document in documents
    ]

    embeddings = embedding_model.embed_documents(texts)

    return embeddings


if __name__ == "__main__":

    documents = load_pdf(PDF_PATH)

    chunks = split_documents(documents)

    embeddings = generate_embeddings(chunks)

    print(f"Total chunks: {len(chunks)}")
    print(f"Total embeddings: {len(embeddings)}")

    for index, embedding in enumerate(embeddings, start=1):

        print(f"\n--- Embedding {index} ---")

        print(f"Dimensions: {len(embedding)}")

        print(f"First 10 values: {embedding[:10]}")
