from app.agents.base import BaseAgent
from app.services.chess_engine import engine as chess_engine

PROMPT_FILE = "app/agents/prompts/evaluate.txt"
evaluate_agent = BaseAgent(PROMPT_FILE)


async def analyze_evaluate(
    session_id: str,
    model: str | None = None,
    language: str = "Türkçe",
) -> dict:
    session = chess_engine.get_session(session_id)
    if not session:
        raise ValueError("Session not found")

    return await evaluate_agent.analyze(
        model=model,
        language=language,
        fen=session.board.fen(),
        legal_moves=", ".join(m.uci() for m in session.board.legal_moves),
        history=", ".join(m.uci() for m in session.board.move_stack),
    )
