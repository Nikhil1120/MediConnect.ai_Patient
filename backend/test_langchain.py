from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

# STEP 1: Create a sample hospital document

hospital_text = """
MediConnect Hospital provides multiple healthcare services.

The cardiology department provides consultations for heart-related
health concerns. Patients can consult qualified cardiologists.

The neurology department provides neurological consultations.
Patients can contact the hospital to learn about available doctors.

The hospital provides emergency services throughout the day.
Patients should contact local emergency services for urgent medical help.

Patients can book appointments through the hospital appointment portal.
The hospital also provides general medicine and diagnostic services.
"""

# STEP 2: Convert the text into a LangChain Document

document = Document(
    page_content=hospital_text,
    metadata={
        "source": "hospital_information.pdf",
        "page": 1
    }
)

# STEP 3: Create the text splitter

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=300,
    chunk_overlap=50,
    separators=["\n\n", "\n", " ", ""]
)

# STEP 4: Split the document

chunks = text_splitter.split_documents([document])

# STEP 5: Display the chunks

print("\nTotal chunks:", len(chunks))

for index, chunk in enumerate(chunks):

    print(f"\n--- CHUNK {index + 1} ---")

    print("Content:", chunk.page_content)

    print("Metadata:", chunk.metadata)
