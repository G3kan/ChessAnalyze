import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ChessBoard from '../components/ChessBoard'
import AnalysisPanel from '../components/AnalysisPanel'
import { useBoardStore } from '../store/boardStore'
import { useConfigStore } from '../store/configStore'
import { useAuthStore } from '../store/authStore'
import { newBoard as apiNewBoard, makeMove, undoMove, fetchModels, aiMove } from '../services/api'

export default function PlayPage() {
  const { t, i18n } = useTranslation()
  const logout = useAuthStore((s) => s.logout)
  const { fen, sessionId, turn, isCheckmate, isGameOver, setBoard, reset } = useBoardStore()
  const { selectedModel, availableModels, setSelectedModel, setAvailableModels, language, setLanguage } = useConfigStore()
  const [aiLevel, setAiLevel] = useState('medium')
  const [aiThinking, setAiThinking] = useState(false)

  useEffect(() => {
    initBoard()
    loadModels()
  }, [])

  const initBoard = async () => {
    try {
      const data = await apiNewBoard()
      setBoard(data.board)
    } catch {
      reset()
    }
  }

  const loadModels = async () => {
    try {
      const data = await fetchModels()
      setAvailableModels(data.models)
      if (data.models.length > 0) setSelectedModel(data.models[0])
    } catch {
      // Ollama not available
    }
  }

  const handleDrop = async (source: string, target: string) => {
    if (!sessionId) return
    try {
      const data = await makeMove(sessionId, source + target)
      setBoard(data)
    } catch {
      // illegal move
    }
  }

  const handleUndo = async () => {
    if (!sessionId) return
    try {
      const data = await undoMove(sessionId)
      setBoard(data)
    } catch {
      // nothing to undo
    }
  }

  const handleNewGame = async () => {
    reset()
    await initBoard()
  }

  const handleAiMove = async () => {
    if (!sessionId || aiThinking || isGameOver) return
    setAiThinking(true)
    try {
      const data = await aiMove(sessionId, selectedModel, language, aiLevel)
      setBoard(data.board)
    } catch {
      // AI move failed
    } finally {
      setAiThinking(false)
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>{t('app.title')}</h1>
        <div>
          <select value={language} onChange={(e) => { setLanguage(e.target.value); i18n.changeLanguage(e.target.value) }}>
            <option value="tr">Türkçe</option>
            <option value="en">English</option>
          </select>
          <select value={selectedModel || ''} onChange={(e) => setSelectedModel(e.target.value)} style={{ marginLeft: 10 }}>
            {availableModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <button onClick={logout} style={{ marginLeft: 10 }}>{t('nav.logout')}</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 20 }}>
        <div>
          <ChessBoard fen={fen} onPieceDrop={handleDrop} />
          <div style={{ display: 'flex', gap: 5, marginTop: 10, alignItems: 'center' }}>
            <button onClick={handleNewGame}>{t('board.new')}</button>
            <button onClick={handleUndo}>{t('board.undo')}</button>
            <select value={aiLevel} onChange={(e) => setAiLevel(e.target.value)} style={{ marginLeft: 10, padding: '4px 8px' }}>
              <option value="easy">Kolay</option>
              <option value="medium">Orta</option>
              <option value="hard">Zor</option>
            </select>
            <button onClick={handleAiMove} disabled={aiThinking || isGameOver} style={{ marginLeft: 5 }}>
              {aiThinking ? 'Düşünüyor...' : 'AI Hamle Yap'}
            </button>
          </div>
          {isCheckmate && <p style={{ color: 'red', fontWeight: 'bold' }}>Şah Mat! {turn === 'white' ? 'Siyah' : 'Beyaz'} kazandı!</p>}
        </div>

        <div style={{ flex: 1 }}>
          <AnalysisPanel />
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: '#666' }}>
        <span>{availableModels.length > 0 ? 'Bağlı' : 'Bağlı Değil'} — Ollama</span>
      </div>
    </div>
  )
}
