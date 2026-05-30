import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { login as apiLogin, register as apiRegister } from '../services/api'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const fn = isRegister ? apiRegister : apiLogin
      const data = await fn(username, password)
      setAuth(data.access_token, username)
      navigate('/play')
    } catch {
      setError(t('auth.error'))
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '100px auto', padding: 20 }}>
      <h2>{isRegister ? t('auth.register.title') : t('auth.login.title')}</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            placeholder={t('auth.username')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder={t('auth.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', marginBottom: 10, padding: 8 }}
          />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: 8 }}>
          {isRegister ? t('auth.register.btn') : t('auth.login.btn')}
        </button>
      </form>
      <p
        style={{ cursor: 'pointer', color: 'blue', marginTop: 10 }}
        onClick={() => setIsRegister(!isRegister)}
      >
        {isRegister ? t('auth.switch.login') : t('auth.switch.register')}
      </p>
    </div>
  )
}
