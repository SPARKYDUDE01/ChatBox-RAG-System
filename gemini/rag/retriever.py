from rag.embeddings import create_query_embedding
from rag.vector_store import search_vector_store

def retrieve_context(query, index, chunks, k=10):
    query_vector = create_query_embedding(query)
    results = search_vector_store(
        index,
        query_vector,
        k
    )
    context = []
    for idx in results:
        context.append(chunks[idx])
    return "\n\n".join(context)
