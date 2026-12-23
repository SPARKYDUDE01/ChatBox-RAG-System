from rag.vector_store import (
    load_index,
    load_chunks,
    search_vector_store
)
import re

from rag.embeddings import create_query_embedding


def search_chunks(
    question,
    current_user_id,
    role,
    selected_document="All Documents",
    k=50
):

    index = load_index()
    chunks = load_chunks()

    query_vector = create_query_embedding(
        question
    )

    distances, indices = search_vector_store(
        index,
        query_vector,
        k
    )

    query_words = set(
         re.findall(r'\w+', question.lower())
    )

    ranked_results = []

    for pos, chunk_index in enumerate(indices):

        if chunk_index < 0:
            continue

        chunk = chunks[chunk_index]

        allowed = False

        if role == "admin":
            allowed = True

        elif chunk["visibility"] == "company":
            allowed = True

        elif str(chunk["user_id"]) == str(current_user_id):
            allowed = True

        if not allowed:
            continue

        # Filter by selected document
        if (
               selected_document != "All Documents"
                and chunk["pdf"] != selected_document):
         continue



        chunk_words = set(
             re.findall(r'\w+', chunk["text"].lower())
        )

        keyword_score = len(
            query_words.intersection(chunk_words)
        )

        semantic_score = 1 / (
            distances[pos] + 0.0001
        )

        final_score = (
            semantic_score * 0.7
            +
            keyword_score * 0.3
        )

        ranked_results.append(
            (
                final_score,
                chunk,
                distances[pos]
            )
        )

    ranked_results.sort(
        key=lambda x: x[0],
        reverse=True
    )





    filtered_results = [
        item[1]
        for item in ranked_results[:5]
    ]

    filtered_distances = [
        item[2]
        for item in ranked_results[:5]
    ]

    return (
        filtered_results,
        filtered_distances
    )
