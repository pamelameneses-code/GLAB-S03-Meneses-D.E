import { useEffect, useState } from 'react'
import Catalog from '../Catalog/Catalog'
import ProductForm from '../ProductForm/ProductForm'

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    function syncRoute() {
      setRoute(window.location.hash)
      if (window.location.hash !== '#/') setNotice('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])
  const productId = route.match(/^#\/editar\/(\d+)$/)?.[1]
  return <>
    <header><div className="container top"><a className="brand" href="#/">Mercado del Día</a><a href="#/">Catálogo</a></div></header>
    <main className="container">
      {route === '#/nuevo' || productId ? <ProductForm key={route} id={productId} onSaved={(message) => {
        setNotice(message)
        window.location.hash = '/'
      }} /> : <Catalog notice={notice} />}
    </main>
  </>
}
