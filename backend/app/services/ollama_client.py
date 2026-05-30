import httpx
from app.config import settings


class OllamaClient:
    def __init__(self, base_url: str = settings.ollama_url):
        self.base_url = base_url.rstrip("/")
        self._client = httpx.AsyncClient(timeout=30.0)

    async def check_health(self) -> bool:
        try:
            resp = await self._client.get(f"{self.base_url}/api/tags")
            return resp.status_code == 200
        except httpx.RequestError:
            return False

    async def list_models(self) -> list[dict]:
        resp = await self._client.get(f"{self.base_url}/api/tags")
        resp.raise_for_status()
        data = resp.json()
        return data.get("models", [])

    async def chat(self, model: str, messages: list[dict], stream: bool = False) -> dict:
        payload = {
            "model": model,
            "messages": messages,
            "stream": stream,
        }
        resp = await self._client.post(f"{self.base_url}/api/chat", json=payload)
        resp.raise_for_status()
        return resp.json()

    async def close(self):
        await self._client.aclose()


ollama_client = OllamaClient()
