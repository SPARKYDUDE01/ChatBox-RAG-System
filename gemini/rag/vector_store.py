import faiss
import pickle
import numpy as np
import os
def save_index(index):

    faiss.write_index(
        index,
        "vector_db/faiss.index"
    )

def create_vector_store(vectors):

    dimension = len(vectors[0])

    index = faiss.IndexFlatL2(dimension)

    vectors = np.array(vectors).astype("float32")

    index.add(vectors)

    return index

def search_vector_store(index, query_embedding, k=3):

    query_embedding = np.array(
        [query_embedding]
    ).astype("float32")

    distances, indices = index.search(
        query_embedding,
        k
    )

    return distances[0], indices[0]


def load_index():

    return faiss.read_index(
        "vector_db/faiss.index"
    )

def save_chunks(chunks):

    with open(
        "vector_db/chunks.pkl",
        "wb"
    ) as f:

        pickle.dump(chunks, f)

def load_chunks():

    with open(
        "vector_db/chunks.pkl",
        "rb"
    ) as f:

        return pickle.load(f)

def append_chunks(new_chunks):

    if os.path.exists("vector_db/chunks.pkl"):

        old_chunks = load_chunks()

        old_chunks.extend(new_chunks)

        print("OLD CHUNKS:", len(old_chunks))
        print("NEW CHUNKS:", len(new_chunks))

        save_chunks(old_chunks)

    else:

        save_chunks(new_chunks)

def append_to_index(vectors):

    vectors = np.array(vectors).astype("float32")

    if os.path.exists("vector_db/faiss.index"):

        index = load_index()
        print("INDEX BEFORE:", index.ntotal)

        index.add(vectors)
        print("INDEX AFTER:", index.ntotal)

    else:

        dimension = vectors.shape[1]

        index = faiss.IndexFlatL2(dimension)

        index.add(vectors)

    save_index(index)
