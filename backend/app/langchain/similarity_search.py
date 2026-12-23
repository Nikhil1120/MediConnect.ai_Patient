from app.langchain.vector_store import get_vector_store


def search_documents(question: str):

    vector_store = get_vector_store()

    results = vector_store.similarity_search_with_score(
        query=question,
        k=3
    )

    print("\nPatient Question:")
    print(question)

    print("\nRetrieved Documents:")

    for index, (document, score) in enumerate(results, start=1):

        print(f"\n--- Result {index} ---")

        print("Content:")
        print(document.page_content)

        print("\nMetadata:")
        print(document.metadata)

        print("\nDistance Score:")
        print(score)


if __name__ == "__main__":

    question = input("\nEnter your hospital-related question: ")

    search_documents(question)
