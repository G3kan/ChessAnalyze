import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBoardStore } from '../store/boardStore'
import { useConfigStore } from '../store/configStore'
import { analyze } from '../services/api'

type AnalysisType = 'evaluate' | 'suggest' | 'review-move' | 'game-review'

export default function AnalysisPanel() {
  const { t } = useTranslation()
  const sessionId = useBoardStore((s) => s.sessionId)
  const selectedModel = useConfigStore((s) => s.selectedModel)
  const language = useConfigStore((s) => s.language)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<AnalysisType>('evaluate')

  const handleAnalyze = async (type: AnalysisType) => {
    if (!sessionId) return
    setActiveTab(type)
    setLoading(true)
    setResult(null)
    try {
      const data = await analyze(type, sessionId, selectedModel, language)
      setResult(data.response)
    } catch {
      setResult(t('analysis.error'))
    } finally {
      setLoading(false)
    }
  }

  const tabs: { key: AnalysisType; label: string }[] = [
    { key: 'evaluate', label: t('analysis.evaluate') },
    { key: 'suggest', label: t('analysis.suggest') },
    { key: 'review-move', label: t('analysis.review') },
    { key: 'game-review', label: t('analysis.coach') },
  ]

  return (
    <div>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleAnalyze(tab.key)}
            disabled={loading}
            style={{
              background: activeTab === tab.key ? '#ddd' : '#fff',
              border: '1px solid #ccc',
              padding: '6px 12px',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        style={{
          border: '1px solid #ccc',
          padding: 10,
          minHeight: 200,
          maxHeight: 400,
          overflowY: 'auto',
          whiteSpace: 'pre-wrap',
          fontSize: 14,
          background: '#fafafa',
        }}
      >
        {loading ? <p>{t('analysis.analyzing')}</p> : result || <p style={{ color: '#999' }}>Analysis will appear here</p>}
      </div>
    </div>
  )
}
