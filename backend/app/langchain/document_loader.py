
from pathlib import Path
from langchain_community.document_loaders import PyMuPDFLoader
from langchain_core.documents import Document

# Locate the sample PDF file
BASE_DIR = Path(__file__).resolve().parent

PDF_PATH = BASE_DIR / "samples" / "hospital_information.pdf"


def load_pdf(file_path: str | Path) -> list[Document]:

    # Check whether the PDF exists
    if not Path(file_path).exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")

    # Initialize the LangChain PDF loader
    loader = PyMuPDFLoader(str(file_path))

    # Load the PDF into LangChain Document objects
    documents = loader.load()

    return documents


# Execute only when this file is directly executed
if __name__ == "__main__":

    documents = load_pdf(PDF_PATH)

    print(f"Total pages: {len(documents)}")

    for index, document in enumerate(documents):

        print(f"\n--- PAGE {index + 1} ---")

        print("Content:")
        print(document.page_content)

        print("\nMetadata:")
        print(document.metadata)
