import { useEffect, useState } from 'react'
import { productService } from '../../services/productService'
import { money } from '../../services/storeApi'
import { useStore } from '../../state/store'

export function Detail({ id }) {
  const { add } = useStore()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const request = new AbortController()
    productService.get(id, request.signal).then(setProduct).catch(() => {
      if (!request.signal.aborted) setError(true)
    })
    return () => request.abort()
  }, [id])
  if (error) return <p className="panel" role="alert">No se pudo cargar el producto. <a href="#/">Volver al catálogo</a></p>
  if (!product) return <p className="panel" role="status">Cargando producto…</p>
  return <article className="panel detail-panel">
    <img src={product.image} alt={product.name} />
    <div><p className="category">{product.category.name}</p><h1>{product.name}</h1>
      <p>{product.description}</p><p><strong>{money.format(product.price)}</strong> · {product.stock} en stock</p>
      <button className="primary" disabled={!product.stock} onClick={() => { add(product); setNotice(`Se agregó ${product.name} al carrito.`) }}>Agregar al carrito</button>
      {notice && <p role="status" className="notice">{notice}</p>}
      <p><a href="#/">Volver al catálogo</a></p></div>
  </article>
}
