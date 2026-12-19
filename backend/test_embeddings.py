from app.services.embedding_service import generate_embedding

text = """
Patients may request an appointment through
the hospital's reception desk or an approved appointment system.
"""

embedding = generate_embedding(text)

print("Embedding generated successfully!")
print("Total dimensions:", len(embedding))
print("First five values:", embedding[:5])
