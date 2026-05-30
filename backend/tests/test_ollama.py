import pytest
from app.services.ollama_client import OllamaClient


@pytest.mark.asyncio
async def test_check_health_returns_false_when_offline():
    client = OllamaClient(base_url="http://localhost:1")
    result = await client.check_health()
    assert result is False
    await client.close()


@pytest.mark.asyncio
async def test_list_models_raises_when_offline():
    client = OllamaClient(base_url="http://localhost:1")
    with pytest.raises(Exception):
        await client.list_models()
    await client.close()
