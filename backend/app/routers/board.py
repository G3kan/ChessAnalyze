import chess
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.routers.auth import get_current_user_id
from app.services.chess_engine import engine

router = APIRouter(prefix="/api/board", tags=["board"])


class MoveRequest(BaseModel):
    move: str


class NewBoardRequest(BaseModel):
    fen: str | None = None


@router.post("/new")
async def new_board(body: NewBoardRequest | None = None, user_id: int = Depends(get_current_user_id)):
    session_id = f"{user_id}_default"
    fen = body.fen if body else None
    engine.new_session(session_id, fen=fen)
    return {"session_id": session_id, "board": engine.get_session_info(session_id)}


@router.get("/{session_id}")
async def get_board(session_id: str, user_id: int = Depends(get_current_user_id)):
    try:
        info = engine.get_session_info(session_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    return info


@router.post("/{session_id}/move")
async def make_move(session_id: str, body: MoveRequest, user_id: int = Depends(get_current_user_id)):
    try:
        engine.apply_move(session_id, body.move)
    except chess.InvalidMoveError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid move")
    except chess.AmbiguousMoveError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ambiguous move")
    except chess.IllegalMoveError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Illegal move")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    return engine.get_session_info(session_id)


@router.post("/{session_id}/undo")
async def undo(session_id: str, user_id: int = Depends(get_current_user_id)):
    try:
        engine.undo_move(session_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    return engine.get_session_info(session_id)
