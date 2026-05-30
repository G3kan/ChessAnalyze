# AGENTS.md — chessanalyz

## Stack
- Python 3 + **FastAPI** + **python-chess** for backend
- **React 18 + Vite + TypeScript** for frontend
- **Ollama** (Podman — `http://localhost:11434`) for LLM analysis
- **JWT** auth (username/password), **SQLite** via SQLAlchemy (async)
- **i18n**: `react-i18next` (Türkçe / English)

## Commands
```bash
# Backend (from backend/ — activate venv first)
source venv/bin/activate
uvicorn app.main:app --reload

# Frontend (from frontend/)
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
npm run dev

# Full backend verification (from backend/)
source venv/bin/activate && ruff check . && mypy . && pytest -v

# Single test file
source venv/bin/activate && pytest tests/test_auth.py -v

# Ollama health check
curl http://localhost:11434/api/tags
```

## Repo structure
```
backend/
├── app/
│   ├── main.py          # FastAPI entrypoint
│   ├── config.py        # pydantic-settings (reads .env)
│   ├── routers/         # auth, board, analysis
│   ├── services/        # chess_engine, ollama_client
│   ├── agents/          # LLM agent system
│   │   └── prompts/     # .txt prompt templates
│   └── models/          # SQLAlchemy models + schemas
├── tests/
└── .env
frontend/
├── src/
│   ├── components/      # ChessBoard, AnalysisPanel, etc.
│   ├── pages/           # LoginPage, PlayPage
│   ├── services/        # api.ts (fetch wrapper)
│   ├── store/           # Zustand stores
│   └── i18n/            # tr.json, en.json
└── vite.config.ts       # proxies /api → backend
```

## Architecture notes
- Board sessions are **in-memory** per user (no persistence — SQLite for users only)
- **Stockfish is NOT used** — only `python-chess` legal moves + LLM analysis
- 4 LLM agents: Evaluate, Suggest, Review, Coach — prompts in `.txt` files
- Ollama model is user-selectable from UI (no hardcoded default)
- Vite dev server proxies `/api` to `127.0.0.1:8000`

## Notable gotchas
- `chess.IllegalMoveError` is a subclass of `ValueError` — catch specific chess exceptions BEFORE `ValueError`
- `react-chessboard` v5 uses `options` prop with `position` (FEN string), not separate props
- `bcrypt` is used directly instead of `passlib` (passlib is incompatible with recent bcrypt)
- Ollama runs inside Podman on localhost:11434 — backend checks health on startup
- Python 3.12+ required
- Node 20+ required (via nvm: `nvm install 20`)
- No CI/CD, no Dockerfile yet — pure local dev
