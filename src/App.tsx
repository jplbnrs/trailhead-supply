import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { CartProvider } from './lib/cart'
import Header from './components/Header'
import Catalog from './pages/Catalog'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Orders from './pages/Orders'
import Login from './pages/Login'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="shell">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Catalog />} />
              <Route path="/p/:id" element={<Product />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </main>
          <footer>
            <span>Trailhead Supply Co. — est. 2019, Bishop CA</span>
            <span>Field-tested gear, shipped anywhere.</span>
          </footer>
        </div>
      </CartProvider>
    </AuthProvider>
  )
}
