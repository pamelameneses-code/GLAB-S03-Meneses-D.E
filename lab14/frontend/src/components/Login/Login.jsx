import { useState } from 'react'
import { useStore } from '../../state/store'
import { authService } from '../../services/storeApi'

export function Login({ next = '/' }) {
  const { signIn } = useStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      signIn(await authService.login({ username, password }))
      window.location.hash = next
    } catch (failure) {
      setError(failure.response?.status === 400
        ? 'Usuario o contraseña incorrectos.'
        : 'No se pudo iniciar sesión. Intenta de nuevo.')
    } finally {
      setPending(false)
    }
  }

  return <>
    <div className="hero compact"><div><h1>Iniciar sesión</h1><p>Ingresa para confirmar tu compra y ver tus pedidos.</p></div></div>
    <form className="panel product-form" onSubmit={submit}>
      <label>Usuario<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /></label>
      <label>Contraseña<input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary" disabled={pending}>Ingresar</button>
    </form>
  </>
}
