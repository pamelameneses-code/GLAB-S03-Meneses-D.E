import { useEffect, useState } from 'react'
import { categoryService } from '../../services/categoryService'
import { productService } from '../../services/productService'

const initialFields = { name: '', description: '', price: '', stock: '', category_id: '' }
const fieldLabels = { name: 'Nombre', description: 'Descripción', price: 'Precio', stock: 'Existencias', category_id: 'Categoría', image: 'Imagen' }

export default function ProductForm({ id, onSaved }) {
  const [fields, setFields] = useState(initialFields)
  const [categories, setCategories] = useState([])
  const [image, setImage] = useState(null)
  const [currentImage, setCurrentImage] = useState('')
  const [status, setStatus] = useState('loading')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const request = new AbortController()
    Promise.all([
      categoryService.list(request.signal),
      id ? productService.get(id, request.signal) : null,
    ]).then(([items, product]) => {
      setCategories(items)
      if (product) {
        const { name, description, price, stock, category, image } = product
        setFields({ name, description, price, stock, category_id: category.id })
        setCurrentImage(image)
      }
      setStatus('ready')
    }).catch(() => { if (!request.signal.aborted) setStatus('error') })
    return () => request.abort()
  }, [id])

  function changeField(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const data = new FormData()
    Object.entries(fields).forEach(([key, value]) => data.append(key, value))
    if (image) data.append('image', image)
    try {
      const product = id ? await productService.update(id, data) : await productService.create(data)
      onSaved(`Se ${id ? 'actualizó' : 'creó'} «${product.name}».`)
    } catch (failure) {
      const details = failure.response?.data
      setError(details && typeof details === 'object'
        ? Object.entries(details).map(([key, messages]) => `${fieldLabels[key] || 'API'}: ${messages}`).join(' ')
        : 'No se pudo guardar el producto. Intenta de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return <>
    <div className="hero compact"><div><h1>{id ? 'Editar producto' : 'Nuevo producto'}</h1><p>Completa los datos para publicar el producto en el catálogo.</p></div></div>
    {status === 'loading' && <p className="panel" role="status">Cargando formulario…</p>}
    {status === 'error' && <p className="panel" role="alert">No se pudo cargar el formulario. <a href="#/">Volver al catálogo</a></p>}
    {status === 'ready' && <form className="panel product-form" onSubmit={submit}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>Nombre<input name="name" value={fields.name} onChange={changeField} required maxLength="140" /></label>
      <label>Descripción<textarea name="description" value={fields.description} onChange={changeField} required rows="3" /></label>
      <div className="form-row">
        <label>Precio (S/)<input name="price" type="number" min="0" max="99999999.99" step=".01" value={fields.price} onChange={changeField} required /></label>
        <label>Existencias<input name="stock" type="number" min="0" step="1" value={fields.stock} onChange={changeField} required /></label>
      </div>
      <label>Categoría<select name="category_id" value={fields.category_id} onChange={changeField} required>
        <option value="">Selecciona una categoría</option>
        {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
      </select></label>
      <label>Imagen{currentImage && <img className="preview" src={currentImage} alt="Imagen actual" />}
        <input type="file" accept="image/*" required={!id} onChange={(event) => setImage(event.target.files[0] ?? null)} />
      </label>
      <div className="actions"><a className="button secondary" href="#/">Cancelar</a><button className="primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar producto'}</button></div>
    </form>}
  </>
}
