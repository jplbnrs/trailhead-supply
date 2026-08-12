import { Link } from 'react-router-dom'
import type { Product } from '../lib/types'

const HUES: Record<string, string> = {
  green: 'var(--pine)',
  black: 'var(--ink)',
  tan: 'var(--tan)',
}

export function tileColor(p: Product): string {
  return HUES[p.attributes?.color ?? ''] ?? 'var(--pine)'
}

export default function ProductTile({ product }: { product: Product }) {
  const clearance = product.tags.includes('clearance')
  return (
    <Link to={`/p/${product.id}`} className="tile">
      <div className="tile-art" style={{ background: tileColor(product) }}>
        <span className="tile-letter">{product.name.charAt(0)}</span>
        {clearance && <span className="tile-flag">Clearance</span>}
      </div>
      <div className="tile-info">
        <span className="tile-sku">{product.sku}</span>
        <span className="tile-name">{product.name}</span>
        <span className="tile-price">${Number(product.price).toFixed(2)}</span>
      </div>
    </Link>
  )
}
