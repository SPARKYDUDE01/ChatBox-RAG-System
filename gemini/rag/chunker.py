from langchain_text_splitters import RecursiveCharacterTextSplitter

def create_chunks(pages, pdf_name, user_id, visibility):

    total_pages = len(pages)

    if total_pages <= 2:
        chunk_size = 800
        chunk_overlap = 100

    elif total_pages <= 15:
        chunk_size = 700
        chunk_overlap = 100

    else:
        chunk_size = 1000
        chunk_overlap = 200

    print(
        f"PDF: {pdf_name} | Pages: {total_pages} | Chunk Size: {chunk_size}"
    )

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap
    )

    all_chunks = []

    for page_data in pages:

        page_num = page_data["page"]
        page_text = page_data["text"]

        chunks = splitter.split_text(page_text)

        for chunk in chunks:

            all_chunks.append({
                "text": chunk,
                "page": page_num,
                "pdf": pdf_name,
                "user_id": user_id,
                "visibility": visibility
            })

    return all_chunks
