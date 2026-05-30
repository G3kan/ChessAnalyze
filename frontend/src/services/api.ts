const API_BASE = '/api'


async function request(path: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return fetch(`${API_BASE}${path}`, { ...options, headers })
}


export async function register(username: string, password: string) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('Register failed')
  return res.json()
}


export async function login(username: string, password: string) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('Login failed')
  return res.json()
}


export async function newBoard(fen?: string) {
  const res = await request('/board/new', {
    method: 'POST',
    body: JSON.stringify(fen ? { fen } : {}),
  })
  if (!res.ok) throw new Error('Failed to create board')
  return res.json()
}


export async function makeMove(sessionId: string, move: string) {
  const res = await request(`/board/${sessionId}/move`, {
    method: 'POST',
    body: JSON.stringify({ move }),
  })
  if (!res.ok) throw new Error('Illegal move')
  return res.json()
}


export async function undoMove(sessionId: string) {
  const res = await request(`/board/${sessionId}/undo`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Cannot undo')
  return res.json()
}


export async function fetchModels() {
  const res = await request('/analysis/models')
  if (!res.ok) throw new Error('Cannot fetch models')
  return res.json()
}


export async function analyze(
  endpoint: 'evaluate' | 'suggest' | 'review-move' | 'game-review',
  sessionId: string,
  model?: string | null,
  language?: string,
) {
  const res = await request(`/analysis/${endpoint}`, {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId,
      model: model || null,
      language: language || 'tr',
    }),
  })
  if (!res.ok) throw new Error('Analysis failed')
  return res.json()
}


export async function aiMove(
  sessionId: string,
  model?: string | null,
  language?: string,
  level?: string,
) {
  const res = await request(`/analysis/ai-move`, {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId,
      model: model || null,
      language: language || 'tr',
      level: level || 'medium',
    }),
  })
  if (!res.ok) throw new Error('AI move failed')
  return res.json()
}
