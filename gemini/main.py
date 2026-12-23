from fastapi import FastAPI, UploadFile, File, Form
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
from rag.generator import generate_answer
from rag.knowledge_base import search_chunks

from rag.pdf_loader import extract_pdf_pages
from rag.chunker import create_chunks
from rag.embeddings import create_embeddings
from rag.vector_store import (
    append_to_index,
    append_chunks
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Query(BaseModel):
    question: str
    history: list = []
    user_id: str
    role: str = "user"
    selected_document: str = "All Documents"


@app.get("/")
def home():
    return {
        "message": "RAG API Running"
    }


@app.post("/ask")
def ask_question(data: Query):


    conversation_history = ""

    for msg in data.history[-6:]:

        role = msg.get("role", "")
        text = msg.get("text", "")

        conversation_history += f"""
{role.upper()}:
{text}

"""


    search_query = f"""
Conversation History:

{conversation_history}

Current Question:

{data.question}
"""

    print("SEARCH QUERY:")
    print(search_query)


    results, distances = search_chunks(
    data.question,
    data.user_id,
    data.role,data.selected_document)





    print("DISTANCES:", distances)
    if len(results) == 0:

        return {
            "answer":
            "I could not find this information in the uploaded documents.\n\nPlease upload the relevant document and try again."
        }

    valid_results = [
    d for d in distances
    if d < 5]

    if len(valid_results) == 0:
     return {
        "answer":
        "I could not find this information in the uploaded documents.\n\nPlease upload the relevant document and try again."
    }

    context = ""

    for chunk in results:

        context += f"""
PDF: {chunk['pdf']}
Page: {chunk['page']}

{chunk['text']}

----------------------------------------
"""

    print("CONTEXT:")
    print(context)


    answer = generate_answer(
        data.question,
        context,
        conversation_history
    )




    sources = []
    if (
    "I could not find this information"
    not in answer):
      sources = [
        {
            "pdf": results[0]["pdf"],
            "page": results[0]["page"]    }    ]

    seen = set()

    for chunk in results:

       key = (
        chunk["pdf"],
        chunk["page"]    )

    if key not in seen:

        sources.append({
            "pdf": chunk["pdf"],
            "page": chunk["page"]
        })

        seen.add(key)

    print("ANSWER:")
    print(answer)



    return {
        "answer": answer,
         "sources" : sources
    }

@app.post("/upload-document")
async def upload_document(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    visibility: str = Form(...)
    ):

    print("UPLOAD HIT")
    print(file.filename)

    os.makedirs("uploads", exist_ok=True)

    file_path = f"uploads/{file.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )


    pages = extract_pdf_pages(
        file_path
    )


    chunks = create_chunks(
        pages,
        file.filename,
        user_id,
        visibility
    )


    vectors = create_embeddings(
        chunks
    )


    append_to_index(
        vectors
    )


    append_chunks(
        chunks
    )

    print(
        f"Indexed PDF: {file.filename} | User: {user_id} | Visibility: {visibility}"
    )

    return {
        "message": "Uploaded & Indexed",
        "file": file.filename,
        "chunks": len(chunks),
        "user_id": user_id,
        "visibility": visibility
    }


@app.get("/documents")
def get_documents():

    files = []

    if os.path.exists("uploads"):

        for file in os.listdir("uploads"):

            if file.endswith(".pdf"):

                files.append(file)

    return {
        "documents": files
    }
