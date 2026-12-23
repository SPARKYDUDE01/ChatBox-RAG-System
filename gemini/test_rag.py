from rag.pdf_loader import extract_pdf_text
from rag.chunker import create_chunks
from rag.embeddings import create_embeddings
from rag.vector_store import create_vector_store
from rag.retriever import retrieve_context
from rag.generator import generate_answer

text = extract_pdf_text("uploads/POLICY_1.pdf")
chunks = create_chunks(text)
vectors = create_embeddings(chunks)
index = create_vector_store(vectors)
question = "What is food safety?"
context = retrieve_context(
    question,
    index,
    chunks
)

answer = generate_answer(
    question,
    context
)

print(answer)
