import chess  # type: ignore[attr-defined]
from dataclasses import dataclass, field
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    import chess.pgn  # noqa: F401


@dataclass
class BoardSession:
    board: chess.Board = field(default_factory=chess.Board)
    session_id: str = ""


class ChessEngine:
    def __init__(self):
        self._sessions: dict[str, BoardSession] = {}

    def new_session(self, session_id: str, fen: Optional[str] = None) -> BoardSession:
        board = chess.Board(fen) if fen else chess.Board()
        session = BoardSession(board=board, session_id=session_id)
        self._sessions[session_id] = session
        return session

    def get_session(self, session_id: str) -> Optional[BoardSession]:
        return self._sessions.get(session_id)

    def apply_move(self, session_id: str, move_san: str) -> BoardSession:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        move = session.board.parse_san(move_san)
        session.board.push(move)
        return session

    def undo_move(self, session_id: str) -> BoardSession:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        if not session.board.move_stack:
            raise ValueError("No moves to undo")
        session.board.pop()
        return session

    def get_legal_moves(self, session_id: str) -> list[str]:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        return [m.uci() for m in session.board.legal_moves]

    def get_pgn(self, session_id: str) -> str:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        exporter = chess.pgn.StringExporter(headers=True, variations=False, comments=False)
        game = chess.pgn.Game.from_board(session.board)
        return game.accept(exporter)

    def get_fen(self, session_id: str) -> str:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        return session.board.fen()

    def get_history(self, session_id: str) -> list[str]:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        return [m.uci() for m in session.board.move_stack]

    def get_session_info(self, session_id: str) -> dict:
        session = self.get_session(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        return {
            "session_id": session_id,
            "fen": self.get_fen(session_id),
            "legal_moves": self.get_legal_moves(session_id),
            "history": self.get_history(session_id),
            "turn": "white" if session.board.turn else "black",
            "is_check": session.board.is_check(),
            "is_checkmate": session.board.is_checkmate(),
            "is_stalemate": session.board.is_stalemate(),
            "is_game_over": session.board.is_game_over(),
        }


engine = ChessEngine()
