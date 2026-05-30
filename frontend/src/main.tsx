import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

console.log('ChessAnalyz frontend starting...')

const root = document.getElementById('root')
console.log('Root element:', root)

try {
  ReactDOM.createRoot(root!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  console.log('Render called successfully')
} catch (e) {
  console.error('Render error:', e)
  root!.innerHTML = `<pre style="color:red">${e}</pre>`
}
