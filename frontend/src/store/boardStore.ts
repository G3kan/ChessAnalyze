import { create } from 'zustand'


interface BoardState {
  fen: string
  history: string[]
  legalMoves: string[]
  sessionId: string | null
  turn: 'white' | 'black'
  isCheck: boolean
  isCheckmate: boolean
  isGameOver: boolean
  setBoard: (data: BoardData) => void
  reset: () => void
}

export interface BoardData {
  fen: string
  history: string[]
  legal_moves: string[]
  session_id?: string
  turn: 'white' | 'black'
  is_check: boolean
  is_checkmate: boolean
  is_game_over: boolean
}

const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export const useBoardStore = create<BoardState>((set) => ({
  fen: initialFen,
  history: [],
  legalMoves: [],
  sessionId: null,
  turn: 'white',
  isCheck: false,
  isCheckmate: false,
  isGameOver: false,
  setBoard: (data: BoardData) =>
    set({
      fen: data.fen,
      history: data.history,
      legalMoves: data.legal_moves,
      sessionId: data.session_id ?? null,
      turn: data.turn,
      isCheck: data.is_check,
      isCheckmate: data.is_checkmate,
      isGameOver: data.is_game_over,
    }),
  reset: () =>
    set({
      fen: initialFen,
      history: [],
      legalMoves: [],
      sessionId: null,
      turn: 'white',
      isCheck: false,
      isCheckmate: false,
      isGameOver: false,
    }),
}))
