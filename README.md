# ChessAnalyz ♟️

> **Vibe Coding ile ~2 saatte yapıldı.**  
> Yapay zeka destekli satranç analiz uygulaması.

Satranç oyuncularının kendini geliştirmesi için **yerel Ollama LLM'leriyle** çalışan analiz ve oyun uygulaması.

**Teknoloji:** FastAPI (Python) · React 18 + Vite + TypeScript · python-chess · Ollama · JWT · SQLite

---

## 🚀 Hızlı Başlangıç (3 Adımda Çalıştır)

### 0. Ön Hazırlık

```bash
# Ollama yüklü değilse:
curl -fsSL https://ollama.ai/install.sh | sh

# Bir model indirin (örneğin):
ollama pull qwen2.5-coder:1.5b
# Daha iyi analiz için: ollama pull hermes3:8b
```

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 2. Frontend

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

### 3. Tarayıcı

`http://localhost:5173` — kayıt ol, giriş yap, oyna.

---

## ✨ Özellikler

| Özellik | Açıklama |
|---|---|
| 🎮 **İnteraktif tahta** | Sürükle-bırak ile hamle yap, geri al, yeni oyun |
| 🤖 **AI rakip** | Kolay / Orta / Zor — LLM karşında oynasın |
| 🔍 **Pozisyon değerlendirme** | "Evaluate" — kim avantajlı, plan ne? |
| 💡 **Hamle önerisi** | "Suggest" — en iyi 3 hamleyi göster |
| 📋 **Hata tespiti** | "Review" — yaptığın hamle iyi mi? |
| 🧠 **Koçluk** | "Coach" — tüm oyunu analiz et |
| 🌐 **Çoklu dil** | Türkçe / English |
| 🔐 **Kullanıcı girişi** | JWT ile kayıt/giriş |

---

## 🐳 Docker

```bash
cp .env.example backend/.env
# NOT: backend/.env içindeki SECRET_KEY'i değiştirin!

docker compose up --build
```

- Frontend: `http://localhost`
- Backend: `http://localhost:8000`

> Ollama Docker dışında çalışıyor olmalı. Varsayılan `host.docker.internal:11434`.

---

## ⚙️ Yapılandırma

```env
SECRET_KEY=buraya-rastgele-bir-anahtar-yazin
DATABASE_URL=sqlite+aiosqlite:///./chessanalyz.db
OLLAMA_URL=http://localhost:11434   # Docker'da: http://host.docker.internal:11434
```

---

## 📂 Proje Yapısı

```
backend/
├── app/
│   ├── main.py           # FastAPI giriş
│   ├── routers/          # auth, board, analysis
│   ├── services/         # chess_engine, ollama_client
│   ├── agents/           # 4 LLM agent + 3 seviye AI rakip
│   │   └── prompts/      # .txt prompt şablonları
│   └── models/           # SQLAlchemy + şemalar
└── tests/

frontend/
├── src/
│   ├── components/       # ChessBoard, AnalysisPanel
│   ├── pages/            # LoginPage, PlayPage
│   ├── services/         # api.ts
│   ├── store/            # Zustand
│   └── i18n/             # tr.json, en.json
└── vite.config.ts        # /api → backend proxy
```

---

## 📝 Notlar

- **Stockfish kullanılmaz.** Tüm analiz ve oyun tarafı LLM (Ollama) ile yapılır.
- **Board oturumları in-memory'dir.** Kullanıcılar SQLite'da saklanır.
- Python 3.12+, Node.js 20+ gerekir.
- Önerilen modeller: `hermes3:8b` (analiz), `qwen2.5-coder:1.5b` (hızlı).
