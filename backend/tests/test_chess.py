import pytest


@pytest.fixture
async def auth_client(client):
    await client.post("/api/auth/register", json={"username": "test", "password": "pass"})
    login = await client.post("/api/auth/login", json={"username": "test", "password": "pass"})
    token = login.json()["access_token"]
    return token


@pytest.mark.asyncio
async def test_new_board(client, auth_client):
    headers = {"Authorization": f"Bearer {auth_client}"}
    resp = await client.post("/api/board/new", json={}, headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "session_id" in data
    assert data["board"]["fen"] == "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"


@pytest.mark.asyncio
async def test_new_board_with_fen(client, auth_client):
    headers = {"Authorization": f"Bearer {auth_client}"}
    fen = "4k3/8/8/8/8/8/8/4K3 w - - 0 1"
    resp = await client.post("/api/board/new", json={"fen": fen}, headers=headers)
    assert resp.status_code == 200
    assert resp.json()["board"]["fen"] == fen


@pytest.mark.asyncio
async def test_make_move(client, auth_client):
    headers = {"Authorization": f"Bearer {auth_client}"}
    new = await client.post("/api/board/new", json={}, headers=headers)
    sid = new.json()["session_id"]
    resp = await client.post(f"/api/board/{sid}/move", json={"move": "e4"}, headers=headers)
    assert resp.status_code == 200
    assert resp.json()["turn"] == "black"
    assert len(resp.json()["history"]) == 1


@pytest.mark.asyncio
async def test_illegal_move(client, auth_client):
    headers = {"Authorization": f"Bearer {auth_client}"}
    new = await client.post("/api/board/new", json={}, headers=headers)
    sid = new.json()["session_id"]
    resp = await client.post(f"/api/board/{sid}/move", json={"move": "e5"}, headers=headers)
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_undo(client, auth_client):
    headers = {"Authorization": f"Bearer {auth_client}"}
    new = await client.post("/api/board/new", json={}, headers=headers)
    sid = new.json()["session_id"]
    await client.post(f"/api/board/{sid}/move", json={"move": "e4"}, headers=headers)
    resp = await client.post(f"/api/board/{sid}/undo", headers=headers)
    assert resp.status_code == 200
    assert resp.json()["turn"] == "white"
    assert len(resp.json()["history"]) == 0


@pytest.mark.asyncio
async def test_board_requires_auth(client):
    resp = await client.post("/api/board/new", json={})
    assert resp.status_code == 403
