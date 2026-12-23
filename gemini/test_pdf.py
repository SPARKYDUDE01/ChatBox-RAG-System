from rag.pdf_loader import extract_pdf_text
from rag.chunker import create_chunks

text = extract_pdf_text("uploads/POLICY_1.pdf")

chunks = create_chunks(text)

print("Characters:", len(text))
print("Total Chunks:", len(chunks))
