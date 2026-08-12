export interface Product {
  id: number
  sku: string
  name: string
  description: string | null
  price: number
  tags: string[]
  attributes: { weight_g?: number; color?: string }
  is_public: boolean
  created_at: string
}

export interface Customer {
  id: string
  user_id: string
  full_name: string
  email: string
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'

export interface Order {
  id: number
  customer_id: string
  status: OrderStatus
  total: number
  placed_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  quantity: number
  unit_price: number
}
