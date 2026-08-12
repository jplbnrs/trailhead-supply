import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Product } from '../lib/types'
import ProductTile from '../components/ProductTile'

const FILTERS = ['all', 'outdoor', 'clearance'] as const
type Filter = (typeof FILTERS)[number]

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .order('sku', { ascending: true })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setProducts((data ?? []) as Product[])
        setLoading(false)
      })
  }, [])

  const visible = useMemo(
    () => (filter === 'all' ? products : products.filter((p) => p.tags.includes(filter))),
    [products, filter],
  )

  return (
    <section>
      <div className="page-head">
        <h1>The Catalog</h1>
        <div className="chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`chip ${filter === f ? 'chip-on' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {loading && <p className="muted">Loading the shelves…</p>}
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {visible.map((p) => (
          <ProductTile key={p.id} product={p} />
        ))}
      </div>
      {!loading && !error && visible.length === 0 && (
        <p className="muted">Nothing on the shelf for that filter.</p>
      )}
    </section>
  )
}
