import { useEffect, useState } from 'react'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'
import ProductCard from '../ProductCard/ProductCard'

export default function Catalog({ notice }) {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('loading')
  const [categoryError, setCategoryError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [pending, setPending] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [feedback, setFeedback] = useState(notice)

  useEffect(() => {
    const request = new AbortController()
    categoryService.list(request.signal).then(setCategories).catch(() => {
      if (!request.signal.aborted) setCategoryError(true)
    })
    return () => request.abort()
  }, [retry])

  useEffect(() => {
    const request = new AbortController()
    productService.list(category, request.signal).then((items) => {
      setProducts(items)
      setStatus('ready')
    }).catch(() => {
      if (!request.signal.aborted) setStatus('error')
    })
    return () => request.abort()
  }, [category, retry])

  async function removeProduct() {
    setDeleting(true)
    setActionError('')
    try {
      await productService.remove(pending.id)
      setProducts((current) => current.filter((item) => item.id !== pending.id))
      setFeedback(`Se eliminó «${pending.name}».`)
      setPending(null)
    } catch {
      setActionError('No se pudo eliminar el producto. Intenta de nuevo.')
    } finally {
      setDeleting(false)
    }
  }

  return <>
    <div className="hero">
      <div><h1>Catálogo de productos</h1><p>Consulta precios y existencias, y administra tus productos.</p></div>
      <a className="button primary" href="#/nuevo">+ Nuevo producto</a>
    </div>
    <div className="toolbar">
      <label>Categoría <select value={category} onChange={(event) => {
        setStatus('loading')
        setCategory(event.target.value)
      }}>
        <option value="">Todas las categorías</option>
        {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      {status === 'ready' && <span>{products.length} {products.length === 1 ? 'producto' : 'productos'}</span>}
    </div>
    {feedback && <p className="notice" role="status">{feedback}</p>}
    {status === 'loading' && <p className="panel" role="status">Cargando productos…</p>}
    {(status === 'error' || categoryError) && <div className="panel" role="alert">
      <p>{status === 'error' ? 'No se pudo cargar el catálogo.' : 'No se pudieron cargar las categorías.'}</p>
      <button className="secondary" onClick={() => { setCategoryError(false); setStatus('loading'); setRetry(retry + 1) }}>Reintentar</button>
    </div>}
    {status === 'ready' && (products.length ? <div className="grid">
      {products.map((product) => <ProductCard key={product.id} product={product} onDelete={(item) => {
        setActionError('')
        setPending(item)
      }} />)}
    </div> : <p className="panel">No hay productos en esta categoría.</p>)}
    {pending && <div className="overlay">
      <section className="panel dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <h2 id="delete-title">Eliminar producto</h2>
        <p>¿Eliminar «{pending.name}» del catálogo?</p>
        {actionError && <p role="alert">{actionError}</p>}
        <div className="actions">
          <button className="secondary" disabled={deleting} onClick={() => setPending(null)}>Cancelar</button>
          <button className="danger" disabled={deleting} onClick={removeProduct}>{deleting ? 'Eliminando…' : 'Confirmar eliminación'}</button>
        </div>
      </section>
    </div>}
  </>
}
