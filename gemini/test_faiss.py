from rag.pdf_loader import extract_pdf_text
from rag.chunker import create_chunks
from rag.embeddings import create_embeddings
from rag.vector_store import create_vector_store

text = extract_pdf_text("uploads/POLICY_1.pdf")
chunks = create_chunks(text)
vectors = create_embeddings(chunks)
index = create_vector_store(vectors)
print("Total vectors stored:", index.ntotal)
