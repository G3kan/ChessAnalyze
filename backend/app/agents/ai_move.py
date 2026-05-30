import re
from app.agents.base import BaseAgent
from app.services.chess_engine import engine as chess_engine

PROMPT_FILE_EASY = "app/agents/prompts/ai_move_easy.txt"
PROMPT_FILE_MEDIUM = "app/agents/prompts/ai_move_medium.txt"
PROMPT_FILE_HARD = "app/agents/prompts/ai_move_hard.txt"

_agents: dict[str, BaseAgent] = {}


def _get_agent(level: str) -> BaseAgent:
    if level not in _agents:
        files = {"easy": PROMPT_FILE_EASY, "medium": PROMPT_FILE_MEDIUM, "hard": PROMPT_FILE_HARD}
        _agents[level] = BaseAgent(files.get(level, PROMPT_FILE_MEDIUM))
    return _agents[level]


async def get_ai_move(
    session_id: str,
    model: str | None = None,
    language: str = "Türkçe",
    level: str = "medium",
) -> dict:
    session = chess_engine.get_session(session_id)
    if not session:
        raise ValueError("Session not found")

    if session.board.is_game_over():
        raise ValueError("Game is over")

    agent = _get_agent(level)
    result = await agent.analyze(
        model=model,
        language=language,
        fen=session.board.fen(),
        legal_moves=", ".join(m.uci() for m in session.board.legal_moves),
    )

    raw = result["response"].strip()
    match = re.search(r'[a-h][1-8][a-h][1-8][qnrb]?', raw)
    if match:
        uci = match.group(0)
    else:
        raise ValueError(f"Could not parse AI move from: {raw}")

    legal_ucis = {m.uci() for m in session.board.legal_moves}
    if uci not in legal_ucis:
        raise ValueError(f"AI suggested illegal move: {uci}")

    session.board.push_uci(uci)
    return {
        "move": uci,
        "board": chess_engine.get_session_info(session_id),
    }
