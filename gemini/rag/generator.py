import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel(
    "gemini-2.5-flash"
)

def generate_answer(
    question,
    context,
    history=""
):

    try:

        prompt = f"""
You are KnowAI, an enterprise document assistant.

CONVERSATION HISTORY:
{history}

DOCUMENT CONTEXT:
{context}

QUESTION:
{question}

IMPORTANT RULES:

1. Answer ONLY from the provided DOCUMENT CONTEXT.
2. Use CONVERSATION HISTORY only to understand follow-up questions.
3. Never use outside knowledge.
4. Never hallucinate information.
5. Never guess or assume missing information.
6. Carefully analyze all retrieved chunks before answering.

- If the document directly answers the question, answer it.

- If the document partially answers the question, explain what the document states and clearly mention what is not specified.

- If the document indicates that something is not assigned, not mentioned, or not defined, explicitly state that instead of replying "I could not find this information."

7. If the user asks follow-up questions like:
   - "Is it required?"
   - "What about that?"
   - "How many?"
   - "Is it preferred?"
   then use the conversation history to determine what "it" refers to.

8. When an answer is found, use this format:

Answer:
<answer>

Source PDF:
<pdf name>

Page Number:
<page number>

Supporting Evidence:
<exact supporting sentence or paragraph>

Now answer the question.
"""

        response = model.generate_content(
            prompt
        )

        return response.text

    except Exception as e:

        return (
            f"Gemini API Error: {str(e)}"
        )
