from sentence_transformers import SentenceTransformer
model = SentenceTransformer(
     "BAAI/bge-small-en-v1.5"
)

def create_embeddings(chunks):

    texts = [
        chunk["text"]
        for chunk in chunks
    ]

    return model.encode(texts)

def create_query_embedding(query):

    return model.encode(query)
