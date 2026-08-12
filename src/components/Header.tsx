import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'

export default function Header() {
  const { session } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const signOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header>
      <div className="masthead">
        <Link to="/" className="brand">
          <span className="brand-mark">▲</span>
          <span>
            Trailhead <em>Supply</em>
          </span>
        </Link>
        <p className="tagline">Field outfitters — packs, steel &amp; wool</p>
      </div>
      <nav>
        <NavLink to="/" end>
          Catalog
        </NavLink>
        <NavLink to="/orders">Orders</NavLink>
        <NavLink to="/cart" className="cart-link">
          Cart{count > 0 && <span className="cart-count">{count}</span>}
        </NavLink>
        <span className="nav-spacer" />
        {session ? (
          <>
            <span className="who">{session.user.email}</span>
            <button className="link-btn" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <NavLink to="/login">Sign in</NavLink>
        )}
      </nav>
    </header>
  )
}
