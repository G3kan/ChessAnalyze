import { create } from 'zustand'


interface ConfigState {
  language: string
  selectedModel: string | null
  availableModels: string[]
  setLanguage: (lang: string) => void
  setSelectedModel: (model: string) => void
  setAvailableModels: (models: string[]) => void
}

export const useConfigStore = create<ConfigState>((set) => ({
  language: localStorage.getItem('language') || 'tr',
  selectedModel: null,
  availableModels: [],
  setLanguage: (lang) => {
    localStorage.setItem('language', lang)
    set({ language: lang })
  },
  setSelectedModel: (model) => set({ selectedModel: model }),
  setAvailableModels: (models) => set({ availableModels: models }),
}))
