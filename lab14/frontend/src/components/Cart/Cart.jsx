import { useState } from 'react'
import { useStore } from '../../state/store'
import { money, orderService } from '../../services/storeApi'
import { Login } from '../Login/Login'

export function Cart() {
  const { cart, change, remove, clear, session, signOut } = useStore()
  const [login, setLogin] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const total = cart.reduce((sum, line) => sum + Math.round(Number(line.product.price) * 100) * line.quantity, 0) / 100

  async function checkout() {
    if (!session) {
      setLogin(true)
      return
    }
    setPending(true)
    setError('')
    try {
      await orderService.create(session.token, cart.map(({ product, quantity }) => ({ product: product.id, quantity })))
      clear()
      window.location.hash = '/mis-pedidos'
    } catch (failure) {
      if (failure.response?.status === 401) {
        signOut()
        setLogin(true)
      } else {
        setError(failure.response?.data?.detail || 'No se pudo registrar el pedido.')
      }
    } finally {
      setPending(false)
    }
  }

  if (login && !session) return <Login next="/carrito" />
  return <>
    <div className="hero"><div><h1>Tu carrito</h1><p>Revisa los productos antes de confirmar.</p></div><a href="#/" className="button secondary">Seguir comprando</a></div>
    <div className="panel store-panel">
      {cart.length === 0 ? <p>Tu carrito está vacío.</p> : <>
        {cart.map(({ product, quantity }) => <div className="cart-line" key={product.id}>
          <img src={product.image} alt="" />
          <div><a href={`#/producto/${product.id}`}><strong>{product.name}</strong></a><p>{money.format(product.price)} por unidad</p></div>
          <label>Cantidad<input aria-label={`Cantidad de ${product.name}`} type="number" min="1" step="1" value={quantity} disabled={pending} onChange={(event) => change(product.id, Number(event.target.value))} /></label>
          <strong>{money.format(Number(product.price) * quantity)}</strong>
          <button className="danger" disabled={pending} onClick={() => remove(product.id)}>Quitar</button>
        </div>)}
        <div className="cart-summary"><p>Total provisional <strong>{money.format(total)}</strong></p>
          <p>El servidor confirma el precio y las existencias al registrar el pedido.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary" onClick={checkout} disabled={pending}>{pending ? 'Confirmando…' : 'Confirmar pedido'}</button>
        </div>
      </>}
    </div>
  </>
}
