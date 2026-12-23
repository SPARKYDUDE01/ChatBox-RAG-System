# AI-Powered ChatBox – RAG-Based Document Intelligence System

An AI-powered document question-answering platform that allows users to upload PDF documents and ask questions based on their content. The system uses Retrieval-Augmented Generation (RAG) to retrieve relevant information and generate context-aware responses using Google's Gemini AI.

## 🚀 Features

- **Document Upload:** Upload PDF documents for processing and analysis.
- **AI-Powered Question Answering:** Ask questions about uploaded documents using natural language.
- **RAG Pipeline:** Extracts text, splits it into chunks, generates embeddings, and retrieves relevant information.
- **Vector Search:** Uses FAISS for similarity-based document retrieval.
- **Gemini Integration:** Generates responses using Google's Gemini models.
- **User Authentication:** Login and registration with JWT-based authentication.
- **Admin Dashboard:** Manage documents, users, analytics, and chat history.
- **Document Management:** Access and manage uploaded documents.
- **Chat History:** Maintain and review previous conversations.

## 🛠️ Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Authentication Backend | Node.js, Express.js, JWT |
| AI Backend | Python, FastAPI |
| AI Model | Google Gemini |
| Embeddings | Sentence Transformers |
| Vector Database | FAISS |
| Database | MySQL |
| PDF Processing | PyMuPDF |
| RAG Framework | Retrieval-Augmented Generation |

## 📁 Project Structure

```text
chat_box/
│
├── Backend/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── adminpages/
│   │   ├── assets/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
├── gemini/
│   ├── rag/
│   ├── uploads/
│   ├── vector_db/
│   ├── main.py
│   ├── build_index.py
│   └── requirements.txt
│
├── auth_db.sql
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd chat_box
```

### 2. Configure the Database

- Open MySQL.
- Execute the SQL commands provided in `auth_db.sql`.
- Configure your database credentials using environment variables.

### 3. Backend Setup (Node.js)

```bash
cd Backend
npm install
```

Create a `.env` file and configure the required environment variables.

Start the backend using the appropriate script defined in `package.json`.

### 4. AI Backend Setup (Python)

```bash
cd gemini
python -m venv venv
```

Activate the virtual environment.

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your Gemini API key and other required settings in the `.env` file.

Start the FastAPI application using its configured Uvicorn entry point.

### 5. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Environment Variables

Create separate `.env` files for the respective backend services.

Configure the required values, including:

- Gemini API key
- Database credentials
- JWT secret
- Admin authentication credentials
- Backend service URLs

**Never commit `.env` files, API keys, passwords, or other sensitive credentials to GitHub.**

## 🔄 How It Works

1. Admin uploads PDF documents through the application.
2. The AI backend extracts text from the uploaded documents.
3. Extracted text is divided into smaller chunks.
4. Sentence Transformer generates vector embeddings.
5. Embeddings are stored in the FAISS vector index.
6. When a user asks a question, the system searches for semantically relevant chunks.
7. Retrieved context is passed to Gemini.
8. Gemini generates a response based on the retrieved document information.
9. The response is displayed in the chat interface.

## 🎯 Project Objective

The objective is to simplify document-based information retrieval by providing an intelligent conversational interface. Instead of manually searching through lengthy PDF documents, users can ask questions and receive relevant answers based on the available documents.

## 🔮 Future Improvements

- Cloud-based document storage.
- Improved retrieval and ranking mechanisms.
- Support for additional document formats.
- Enhanced response evaluation and source citations.
- Scalable deployment and performance optimization.

## 👩‍💻 Author

**[Shivanshi Singh]**

GitHub: [Your GitHub Profile URL]
(https://github.com/SPARKYDUDE01)
