def split_text_into_chunks(
    text: str,
    chunk_size: int=1000,
    overlap: int=150
):
    if chunk_size <= 0:
        raise ValueError("Chunk size must be greater than zero")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("Overlap must be smaller than chunk size")

    text = text.strip()

    if not text:
        return []

    chunks = []
    start = 0

    while start < len(text):

        end = min(start + chunk_size, len(text))

        # Avoid cutting a word in the middle
        if end < len(text):
            space_position = text.rfind(" ", start, end)

            if space_position > start:
                end = space_position

        chunk_content = text[start:end].strip()

        if chunk_content:
            chunks.append({
                "chunk_index": len(chunks),
                "content": chunk_content,
                "character_count": len(chunk_content)
            })

        if end >= len(text):
            break

        start = end - overlap

    return chunks
