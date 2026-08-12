import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import type { Customer, Order } from '../lib/types'

export default function Cart() {
  const { items, setQty, remove, clear, subtotal } = useCart()
  const { session } = useAuth()
  const navigate = useNavigate()
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkout = async () => {
    if (!session) {
      navigate('/login?next=/cart')
      return
    }
    setPlacing(true)
    setError(null)
    try {
      const { data: customer, error: custErr } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', session.user.id)
        .single()
      if (custErr) throw custErr

      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert({ customer_id: (customer as Customer).id, status: 'pending' })
        .select('*')
        .single()
      if (orderErr) throw orderErr

      const { error: itemsErr } = await supabase.from('order_items').insert(
        items.map((i) => ({
          order_id: (order as Order).id,
          product_id: i.product.id,
          quantity: i.qty,
          unit_price: i.product.price,
        })),
      )
      if (itemsErr) throw itemsErr

      clear()
      navigate('/orders')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not place the order')
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <section>
        <h1>Your Cart</h1>
        <p className="muted">
          Empty. Go stock up in the <Link to="/">catalog</Link>.
        </p>
      </section>
    )
  }

  return (
    <section>
      <h1>Your Cart</h1>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Line</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.product.id}>
              <td>
                <Link to={`/p/${i.product.id}`}>{i.product.name}</Link>
                <span className="tile-sku"> {i.product.sku}</span>
              </td>
              <td>${Number(i.product.price).toFixed(2)}</td>
              <td>
                <div className="qty">
                  <button onClick={() => setQty(i.product.id, i.qty - 1)}>−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.product.id, i.qty + 1)}>+</button>
                </div>
              </td>
              <td>${(i.qty * Number(i.product.price)).toFixed(2)}</td>
              <td>
                <button className="link-btn" onClick={() => remove(i.product.id)}>
                  remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cart-footer">
        <span className="price">Subtotal ${subtotal.toFixed(2)}</span>
        <button className="btn-primary" onClick={checkout} disabled={placing}>
          {placing ? 'Placing…' : session ? 'Place order' : 'Sign in to order'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
