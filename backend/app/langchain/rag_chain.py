
import os
from pathlib import Path

from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

from app.langchain.vector_store import get_vector_store

# Load backend .env file
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


# Convert retrieved documents into readable context
def format_documents(documents):

    formatted_text = []

    for document in documents:

        content = document.page_content

        source = document.metadata.get("source", "Unknown")
        page = document.metadata.get("page", "Unknown")

        formatted_text.append(
            f"Source: {source}, Page: {page}\n{content}"
        )

    return "\n\n".join(formatted_text)


# Build the RAG chain
def build_rag_chain():

    api_key = os.getenv("GOOGLE_API_KEY")

    if not api_key:
        raise ValueError("GOOGLE_API_KEY is missing")

    # 1. Connect to the vector database
    vector_store = get_vector_store()

    # 2. Create a retriever
    retriever = vector_store.as_retriever(
        search_kwargs={"k": 3}
    )

    # 3. Initialize Gemini
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=api_key
    )

    # 4. Create the prompt template
    prompt = ChatPromptTemplate.from_template(
        """
        You are MediConnect AI, a hospital information assistant.

        Answer the patient's question using ONLY the
        information provided in the context.

        Rules:
        - Do not invent hospital information.
        - If the answer is not available in the context,
          clearly say that you do not have that information.
        - Give simple and understandable answers.
        - Do not provide medical diagnoses or prescriptions.
        - If the context is empty, say that the information
          is not available in the hospital documents.

        Context:
        {context}

        Patient Question:
        {question}

        Answer:
        """
    )

    # 5. Retrieve and display documents
    def retrieve_context(inputs):

        question = inputs["question"]

        documents = retriever.invoke(question)

        print("\n===== RETRIEVED DOCUMENTS =====")

        if not documents:
            print("No documents retrieved!")
            return ""

        for index, document in enumerate(documents, start=1):

            print(f"\nDocument {index}:")
            print(document.page_content)

            print("\nMetadata:")
            print(document.metadata)

        context = format_documents(documents)

        print("\n===== FORMATTED CONTEXT =====")
        print(context)

        return context

    # 6. Connect retrieval, prompt and Gemini
    rag_chain = (
        RunnablePassthrough.assign(
            context=retrieve_context
        )
        | prompt
        | llm
        | StrOutputParser()
    )

    return rag_chain


# Run the chatbot
if __name__ == "__main__":

    rag_chain = build_rag_chain()

    print("\n===== MediConnect AI RAG Chatbot =====")
    print("Type 'exit' to stop.\n")

    while True:

        question = input("Patient: ").strip()

        if question.lower() in ["exit", "quit"]:
            print("Chatbot stopped.")
            break

        if not question:
            continue

        try:

            answer = rag_chain.invoke({
                "question": question
            })

            print("\nMediConnect AI:", answer)
            print()

        except Exception as error:

            print("\nError:", error)
