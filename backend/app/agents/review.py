from app.agents.base import BaseAgent
from app.services.chess_engine import engine as chess_engine

PROMPT_FILE = "app/agents/prompts/review_move.txt"
review_agent = BaseAgent(PROMPT_FILE)


async def analyze_review(
    session_id: str,
    model: str | None = None,
    language: str = "Türkçe",
) -> dict:
    session = chess_engine.get_session(session_id)
    if not session:
        raise ValueError("Session not found")

    if len(session.board.move_stack) < 1:
        raise ValueError("No moves to review")

    last_move = session.board.move_stack[-1]
    fen_before = session.board.fen()

    # undo to get the position before the move
    session.board.pop()
    fen_after = session.board.fen()
    session.board.push(last_move)

    return await review_agent.analyze(
        model=model,
        language=language,
        fen_before=fen_before,
        fen_after=fen_after,
        last_move=last_move.uci(),
        legal_moves=", ".join(m.uci() for m in session.board.legal_moves),
        history=", ".join(m.uci() for m in session.board.move_stack),
    )
