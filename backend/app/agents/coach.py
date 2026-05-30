from app.agents.base import BaseAgent
from app.services.chess_engine import engine as chess_engine

PROMPT_FILE = "app/agents/prompts/coach.txt"
coach_agent = BaseAgent(PROMPT_FILE)


async def analyze_coach(
    session_id: str,
    model: str | None = None,
    language: str = "Türkçe",
) -> dict:
    session = chess_engine.get_session(session_id)
    if not session:
        raise ValueError("Session not found")

    return await coach_agent.analyze(
        model=model,
        language=language,
        pgn=chess_engine.get_pgn(session_id),
        history=", ".join(m.uci() for m in session.board.move_stack),
    )
