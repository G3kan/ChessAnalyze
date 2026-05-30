from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.routers.auth import get_current_user_id
from app.services.ollama_client import ollama_client
from app.agents.evaluate import analyze_evaluate
from app.agents.suggest import analyze_suggest
from app.agents.review import analyze_review
from app.agents.coach import analyze_coach
from app.agents.ai_move import get_ai_move

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


class AnalysisRequest(BaseModel):
    session_id: str
    model: str | None = None
    language: str = "Türkçe"


class AIMoveRequest(AnalysisRequest):
    level: str = "medium"


@router.get("/models")
async def list_models(user_id: int = Depends(get_current_user_id)):
    try:
        models = await ollama_client.list_models()
        return {"models": [m.get("name", "") for m in models]}
    except Exception:
        raise HTTPException(status_code=503, detail="Ollama not available")


@router.post("/evaluate")
async def evaluate(body: AnalysisRequest, user_id: int = Depends(get_current_user_id)):
    try:
        result = await analyze_evaluate(
            session_id=body.session_id,
            model=body.model,
            language=body.language,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Analysis failed: {e}")


@router.post("/suggest")
async def suggest(body: AnalysisRequest, user_id: int = Depends(get_current_user_id)):
    try:
        result = await analyze_suggest(
            session_id=body.session_id,
            model=body.model,
            language=body.language,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Analysis failed: {e}")


@router.post("/review-move")
async def review_move(body: AnalysisRequest, user_id: int = Depends(get_current_user_id)):
    try:
        result = await analyze_review(
            session_id=body.session_id,
            model=body.model,
            language=body.language,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Review failed: {e}")


@router.post("/game-review")
async def game_review(body: AnalysisRequest, user_id: int = Depends(get_current_user_id)):
    try:
        result = await analyze_coach(
            session_id=body.session_id,
            model=body.model,
            language=body.language,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Review failed: {e}")


@router.post("/ai-move")
async def ai_move(body: AIMoveRequest, user_id: int = Depends(get_current_user_id)):
    try:
        result = await get_ai_move(
            session_id=body.session_id,
            model=body.model,
            language=body.language,
            level=body.level,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"AI move failed: {e}")
