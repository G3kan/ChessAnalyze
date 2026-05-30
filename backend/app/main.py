from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.models.database import init_db
from app.routers.auth import router as auth_router
from app.routers.board import router as board_router
from app.routers.analysis import router as analysis_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="ChessAnalyz", version="0.1.0", lifespan=lifespan)

app.include_router(auth_router)
app.include_router(board_router)
app.include_router(analysis_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
