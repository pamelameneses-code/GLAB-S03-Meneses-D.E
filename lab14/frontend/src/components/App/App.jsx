import { useEffect, useState } from 'react'
import Catalog from '../Catalog/Catalog'
import ProductForm from '../ProductForm/ProductForm'
import { Login } from '../Login/Login'
import { Cart } from '../Cart/Cart'
import { Orders } from '../Orders/Orders'
import { Detail } from '../Detail/Detail'
import { StoreProvider, useStore } from '../../state/store'
import '../../store.css'

function Storefront() {
  const [route, setRoute] = useState(window.location.hash || '#/')
  const [notice, setNotice] = useState('')
  const { session, signOut, count } = useStore()
  useEffect(() => {
    function sync() {
      setRoute(window.location.hash || '#/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const edit = route.match(/^#\/editar\/(\d+)$/)?.[1]
  const detail = route.match(/^#\/producto\/(\d+)$/)?.[1]
  const user = session?.user
  let screen

  if (route === '#/carrito') screen = <Cart />
  else if (route === '#/ingreso') screen = <Login />
  else if (route === '#/mis-pedidos') screen = user ? <Orders /> : <Login next="/mis-pedidos" />
  else if (detail) screen = <Detail key={detail} id={detail} />
  else if (route === '#/nuevo' || edit) screen = <ProductForm key={route} id={edit} onSaved={(message) => {
    setNotice(message)
    window.location.hash = '/'
  }} />
  else screen = <Catalog notice={notice} />

  return <>
    <header><div className="container top"><a className="brand" href="#/">Mercado del Día</a>
      <nav aria-label="Tienda" className="store-nav">
        <a href="#/">Catálogo</a><a href="#/carrito">Carrito <strong>{count}</strong></a>
        {user ? <><a href="#/mis-pedidos">Mis pedidos</a>
          <span>{user.first_name || user.username}</span>
          <button className="secondary" onClick={signOut}>Salir</button>
        </> : <a href="#/ingreso">Ingresar</a>}
      </nav>
    </div></header>
    <main className="container">{screen}</main>
  </>
}

export default function App() {
  return <StoreProvider><Storefront /></StoreProvider>
}
