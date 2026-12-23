from rag.pdf_loader import extract_pdf_text
from rag.chunker import create_chunks
from rag.embeddings import create_embeddings

text = extract_pdf_text("uploads/POLICY_1.pdf")
chunks = create_chunks(text)
vectors = create_embeddings(chunks)
print("Chunks:", len(chunks))
print("Vectors:", len(vectors))
print("Dimension:", len(vectors[0]))
