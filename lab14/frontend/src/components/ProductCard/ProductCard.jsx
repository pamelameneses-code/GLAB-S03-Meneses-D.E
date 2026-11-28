import { useStore } from '../../state/store'

const priceFormat = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export default function ProductCard({ product, onDelete }) {
  const { add } = useStore()
  return <article className="card">
    <img src={product.image} alt={product.name} />
    <div className="card-body">
      <span className="category">{product.category.name}</span>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <div className="product-meta"><strong>{priceFormat.format(product.price)}</strong><span>{product.stock} en stock</span></div>
      <div className="actions">
        <button className="primary" disabled={!product.stock} onClick={() => add(product)}>Agregar al carrito</button>
        <a className="button secondary" href={`#/producto/${product.id}`}>Ver detalle</a>
      </div>
      <div className="actions">
        <a className="button secondary" href={`#/editar/${product.id}`}>Editar</a>
        <button className="danger" onClick={() => onDelete(product)}>Eliminar</button>
      </div>
    </div>
  </article>
}
