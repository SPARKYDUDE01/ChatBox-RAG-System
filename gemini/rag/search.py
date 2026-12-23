from rag.pdf_loader import extract_pdf_text
from rag.chunker import create_chunks
from rag.embeddings import (
    create_embeddings,
    create_query_embedding
)
from rag.vector_store import (
    create_vector_store,
    search_vector_store
)

text = extract_pdf_text("uploads/POLICY_1.pdf")
chunks = create_chunks(text)

vectors = create_embeddings(chunks)

index = create_vector_store(vectors)


def search_chunks(question, k=10):

    query_vector = create_query_embedding(question)

    results = search_vector_store(
        index,
        query_vector,
        k=k
    )

    matched_chunks = []

    for idx in results:
        matched_chunks.append(chunks[idx])

    return matched_chunks
