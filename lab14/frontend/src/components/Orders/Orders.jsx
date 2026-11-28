import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { money, orderService } from '../../services/storeApi'

export function Orders() {
  const { session } = useStore()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const request = new AbortController()
    orderService.list(session.token, request.signal).then(setOrders).catch((failure) => {
      if (request.signal.aborted) return
      setError(failure.response?.status === 401 ? 'La sesión expiró. Sal e ingresa de nuevo.' : 'No se pudieron cargar tus pedidos.')
    })
    return () => request.abort()
  }, [session.token])

  return <>
    <div className="hero"><div><h1>Mis pedidos</h1><p>Pedidos de {session.user.first_name || session.user.username}.</p></div><a className="button secondary" href="#/">Volver al catálogo</a></div>
    {error ? <p role="alert" className="panel store-panel">{error}</p> : orders === null
      ? <p role="status" className="panel store-panel">Cargando pedidos…</p>
      : !orders.length ? <p className="panel store-panel">Todavía no tienes pedidos.</p>
      : orders.map((order) => <article key={order.id} className="panel store-panel">
        <h2>Pedido #{order.id}</h2>
        <p>{new Date(order.created_at).toLocaleString('es-PE')} · {order.status === 'pending' ? 'Pendiente' : order.status}</p>
        <ul>{order.items.map((item) => <li key={item.product}>{item.quantity} × {item.product_name} · {money.format(item.unit_price)} por unidad</li>)}</ul>
        <strong>Total confirmado {money.format(order.total)}</strong>
      </article>)}
  </>
}
