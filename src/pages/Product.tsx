import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product as ProductRow } from '../lib/types'
import { tileColor } from '../components/ProductTile'
import { useCart } from '../lib/cart'

export default function Product() {
  const { id } = useParams()
  const { add } = useCart()
  const [product, setProduct] = useState<ProductRow | null>(null)
  const [qty, setQty] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    supabase
      .from('products')
      .select('*')
      .eq('id', Number(id))
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setProduct(data as ProductRow)
      })
  }, [id])

  if (error) return <p className="error">{error}</p>
  if (!product) return <p className="muted">Fetching from the stockroom…</p>

  const weight = product.attributes?.weight_g

  return (
    <section className="product-page">
      <div className="product-art" style={{ background: tileColor(product) }}>
        <span className="tile-letter">{product.name.charAt(0)}</span>
      </div>
      <div className="product-detail">
        <span className="tile-sku">{product.sku}</span>
        <h1>{product.name}</h1>
        <p className="product-desc">{product.description}</p>
        <dl className="specs">
          {weight != null && (
            <>
              <dt>Weight</dt>
              <dd>{weight} g</dd>
            </>
          )}
          {product.attributes?.color && (
            <>
              <dt>Color</dt>
              <dd>{product.attributes.color}</dd>
            </>
          )}
          <dt>Tags</dt>
          <dd>{product.tags.join(', ')}</dd>
        </dl>
        <div className="buy-row">
          <span className="price">${Number(product.price).toFixed(2)}</span>
          <div className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(qty + 1)}>+</button>
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              add(product, qty)
              setAdded(true)
              setTimeout(() => setAdded(false), 1500)
            }}
          >
            {added ? 'Added ✓' : 'Add to cart'}
          </button>
        </div>
        <Link to="/" className="back-link">
          ← Back to the catalog
        </Link>
      </div>
    </section>
  )
}
