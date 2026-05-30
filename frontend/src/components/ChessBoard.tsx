import { useMemo } from 'react'

interface Props {
  fen: string
  boardOrientation?: 'white' | 'black'
  onPieceDrop?: (source: string, target: string) => void
  squareStyles?: Record<string, React.CSSProperties>
}

const PIECE_UNICODE: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const SQ_SIZE = 50
const LABEL_SIZE = 18

function fenToBoard(fen: string): string[][] {
  const rows = fen.split(' ')[0].split('/')
  return rows.map((row) => {
    const squares: string[] = []
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        for (let i = 0; i < parseInt(ch); i++) squares.push('')
      } else {
        squares.push(ch)
      }
    }
    return squares
  })
}

export default function ChessBoard({ fen, boardOrientation = 'white', onPieceDrop }: Props) {
  const board = useMemo(() => fenToBoard(fen), [fen])
  const rows = boardOrientation === 'white' ? [...board] : [...board].reverse()
  const filesDisplay = boardOrientation === 'white' ? FILES : [...FILES].reverse()

  const handleDragStart = (e: React.DragEvent, square: string, piece: string) => {
    if (!piece || !onPieceDrop) return
    e.dataTransfer.setData('text/plain', JSON.stringify({ square, piece }))
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetSquare: string) => {
    e.preventDefault()
    if (!onPieceDrop) return
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'))
      onPieceDrop(data.square, targetSquare)
    } catch {
      // ignore
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  return (
    <div style={{ display: 'inline-block' }}>
      {/* top file labels */}
      <div style={{ display: 'flex' }}>
        <div style={{ width: LABEL_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }} />
        {filesDisplay.map((f) => (
          <div key={f} style={{ width: SQ_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }}>
            {f}
          </div>
        ))}
        <div style={{ width: LABEL_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }} />
      </div>

      <div style={{ display: 'flex' }}>
        {/* left rank labels */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((_, ri) => {
            const rank = boardOrientation === 'white' ? 8 - ri : ri + 1
            return (
              <div
                key={rank}
                style={{
                  width: LABEL_SIZE,
                  height: SQ_SIZE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {rank}
              </div>
            )
          })}
        </div>

        {/* board grid */}
        <div style={{ border: '2px solid #333' }}>
          {rows.map((row, ri) => (
            <div key={ri} style={{ display: 'flex' }}>
              {row.map((piece, ci) => {
                const rank = boardOrientation === 'white' ? 8 - ri : ri + 1
                const file = filesDisplay[ci]
                const square = file + rank
                const isLight = (ri + ci) % 2 === 0
                const bgColor = isLight ? '#f0d9b5' : '#b58863'
                const pieceColor = piece === piece.toUpperCase() ? '#fff' : '#000'

                return (
                  <div
                    key={square}
                    draggable={!!piece && !!onPieceDrop}
                    onDragStart={(e) => handleDragStart(e, square, piece)}
                    onDrop={(e) => handleDrop(e, square)}
                    onDragOver={handleDragOver}
                    style={{
                      width: SQ_SIZE,
                      height: SQ_SIZE,
                      backgroundColor: bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 32,
                      cursor: piece ? 'grab' : 'default',
                      userSelect: 'none',
                      textShadow: piece
                        ? pieceColor === '#fff'
                          ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000'
                          : 'none'
                        : 'none',
                      color: pieceColor,
                    }}
                  >
                    {piece ? PIECE_UNICODE[piece] : ''}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* right rank labels */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((_, ri) => {
            const rank = boardOrientation === 'white' ? 8 - ri : ri + 1
            return (
              <div
                key={rank}
                style={{
                  width: LABEL_SIZE,
                  height: SQ_SIZE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {rank}
              </div>
            )
          })}
        </div>
      </div>

      {/* bottom file labels */}
      <div style={{ display: 'flex' }}>
        <div style={{ width: LABEL_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }} />
        {filesDisplay.map((f) => (
          <div key={f} style={{ width: SQ_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }}>
            {f}
          </div>
        ))}
        <div style={{ width: LABEL_SIZE, textAlign: 'center', fontSize: 12, lineHeight: `${LABEL_SIZE}px` }} />
      </div>
    </div>
  )
}
