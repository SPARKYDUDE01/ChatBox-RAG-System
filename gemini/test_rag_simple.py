from rag.generator import generate_answer

context = """
Food Safety Policy aims to ensure all work activities are done safely.
Management is responsible for providing and maintaining a safe working environment.
"""

question = "What is the aim of Food Safety Policy?"

answer = generate_answer(
    question,
    context
)

print(answer)
