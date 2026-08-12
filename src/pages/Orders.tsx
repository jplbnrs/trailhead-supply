import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Order, OrderItem, Product } from '../lib/types'

interface OrderView extends Order {
  items: (OrderItem & { product?: Product })[]
}

export default function Orders() {
  const { session, loading } = useAuth()
  const [orders, setOrders] = useState<OrderView[]>([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session) return
    const run = async () => {
      setFetching(true)
      try {
        // flat queries + client-side join (keeps the API surface simple)
        const { data: orderRows, error: ordersErr } = await supabase
          .from('orders')
          .select('*')
          .order('placed_at', { ascending: false })
        if (ordersErr) throw ordersErr
        const orderList = (orderRows ?? []) as Order[]

        let itemList: OrderItem[] = []
        if (orderList.length > 0) {
          const { data: itemRows, error: itemsErr } = await supabase
            .from('order_items')
            .select('*')
            .in('order_id', orderList.map((o) => o.id))
          if (itemsErr) throw itemsErr
          itemList = (itemRows ?? []) as OrderItem[]
        }

        let productList: Product[] = []
        if (itemList.length > 0) {
          const ids = [...new Set(itemList.map((i) => i.product_id))]
          const { data: productRows, error: productsErr } = await supabase
            .from('products')
            .select('*')
            .in('id', ids)
          if (productsErr) throw productsErr
          productList = (productRows ?? []) as Product[]
        }

        const productsById = new Map(productList.map((p) => [p.id, p]))
        setOrders(
          orderList.map((o) => ({
            ...o,
            items: itemList
              .filter((i) => i.order_id === o.id)
              .map((i) => ({ ...i, product: productsById.get(i.product_id) })),
          })),
        )
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load orders')
      } finally {
        setFetching(false)
      }
    }
    run()
  }, [session])

  if (loading) return <p className="muted">Checking your credentials…</p>
  if (!session)
    return (
      <section>
        <h1>Your Orders</h1>
        <p className="muted">
          <Link to="/login?next=/orders">Sign in</Link> to see your order ledger.
        </p>
      </section>
    )

  return (
    <section>
      <h1>Your Orders</h1>
      {fetching && <p className="muted">Opening the ledger…</p>}
      {error && <p className="error">{error}</p>}
      {!fetching && orders.length === 0 && (
        <p className="muted">
          No orders yet. The <Link to="/">catalog</Link> awaits.
        </p>
      )}
      <div className="orders">
        {orders.map((o) => (
          <article key={o.id} className="order-card">
            <header className="order-head">
              <span className="order-id">Order #{o.id}</span>
              <span className={`status status-${o.status}`}>{o.status}</span>
              <span className="order-date">
                {new Date(o.placed_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="price">${Number(o.total).toFixed(2)}</span>
            </header>
            <ul className="order-lines">
              {o.items.map((i) => (
                <li key={i.id}>
                  <span>
                    {i.quantity} × {i.product?.name ?? `item #${i.product_id}`}
                  </span>
                  <span>${(i.quantity * Number(i.unit_price)).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
