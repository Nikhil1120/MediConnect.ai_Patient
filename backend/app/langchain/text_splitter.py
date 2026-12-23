from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.langchain.document_loader import load_pdf, PDF_PATH


def split_documents(documents: list[Document]) -> list[Document]:

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=150,
        separators=["\n\n", "\n", " ", ""]
    )

    chunks = text_splitter.split_documents(documents)

    return chunks


if __name__ == "__main__":

    documents = load_pdf(PDF_PATH)

    chunks = split_documents(documents)

    print(f"Total original pages: {len(documents)}")
    print(f"Total chunks: {len(chunks)}")

    for index, chunk in enumerate(chunks, start=1):

        print(f"\n--- Chunk {index} ---")
        print(chunk.page_content)
        print(f"Metadata: {chunk.metadata}")
        print(f"Characters: {len(chunk.page_content)}")
