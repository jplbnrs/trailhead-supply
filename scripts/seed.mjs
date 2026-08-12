// Seeds a fresh Supabase project: auth users via the admin API, then app
// data through PostgREST with the service-role key (bypasses RLS).
//
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
//
// Idempotent-ish: refuses to run if products already exist.

import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.')
  process.exit(1)
}

const db = createClient(url, serviceKey, { auth: { persistSession: false } })

const NAMED_USERS = [
  ['alice@example.com', 'poc-alice-1'],
  ['trailhead+demo@example.com', 'trailhead-demo-1'],
  ['bob.shopper@example.com', 'poc-bob-1'],
  ['carol.shopper@example.com', 'poc-carol-1'],
  ['dan.shopper@example.com', 'poc-dan-1'],
  ['erin.shopper@example.com', 'poc-erin-1'],
  ['frank.shopper@example.com', 'poc-frank-1'],
  ['gina.shopper@example.com', 'poc-gina-1'],
  ['hank.shopper@example.com', 'poc-hank-1'],
  ['ivy.shopper@example.com', 'poc-ivy-1'],
]

const PRODUCT_NAMES = [
  'Trail pack', 'Steel kettle', 'Wool blanket', 'Lantern', 'Compass',
  'Rope coil', 'Field notebook', 'Canteen', 'Boot laces', 'Map case',
]
const COLORS = ['green', 'black', 'tan']

async function main() {
  const { count, error: countErr } = await db
    .from('products')
    .select('*', { count: 'exact', head: true })
  if (countErr) throw countErr
  if ((count ?? 0) > 0) {
    console.log(`products already seeded (${count} rows) — nothing to do`)
    return
  }

  // 30 auth users -> 30 customers
  console.log('creating auth users...')
  const users = []
  for (let n = 1; n <= 30; n++) {
    const [email, password] =
      n <= NAMED_USERS.length
        ? NAMED_USERS[n - 1]
        : [`shopper${n}@example.com`, `poc-shopper-${n}`]
    const { data, error } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (error) throw new Error(`createUser ${email}: ${error.message}`)
    users.push({ id: data.user.id, email })
  }

  console.log('inserting customers...')
  const fullName = (email) => {
    const stem = email.split('@')[0].replace('+demo', '')
    return stem
      .split(/[._]/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }
  const { data: customers, error: custErr } = await db
    .from('customers')
    .insert(users.map((u) => ({ user_id: u.id, full_name: fullName(u.email), email: u.email })))
    .select('id')
  if (custErr) throw custErr

  console.log('inserting products...')
  const products = []
  for (let n = 1; n <= 60; n++) {
    products.push({
      sku: `SKU-${String(n).padStart(4, '0')}`,
      name: `${PRODUCT_NAMES[(n - 1) % 10]} Mk${(n % 3) + 1}`,
      description: `Catalog item number ${n}`,
      price: (9.99 + (n % 40) * 3.5).toFixed(2),
      tags: n % 5 === 0 ? ['clearance', 'outdoor'] : ['outdoor'],
      attributes: { weight_g: 200 + (n % 8) * 150, color: COLORS[n % 3] },
      is_public: n % 11 !== 0,
    })
  }
  const { data: productRows, error: prodErr } = await db
    .from('products')
    .insert(products)
    .select('id, price')
  if (prodErr) throw prodErr

  console.log('inserting orders...')
  const STATUSES = ['pending', 'paid', 'paid', 'shipped', 'cancelled']
  const now = Date.now()
  const orders = []
  for (let n = 1; n <= 150; n++) {
    orders.push({
      customer_id: customers[n % 30].id,
      status: STATUSES[n % 5],
      placed_at: new Date(now - n * 3600 * 1000).toISOString(),
    })
  }
  const { data: orderRows, error: orderErr } = await db
    .from('orders')
    .insert(orders)
    .select('id')
  if (orderErr) throw orderErr

  console.log('inserting order items (trigger recalculates totals)...')
  const items = []
  for (let n = 1; n <= 520; n++) {
    const product = productRows[n % 60]
    items.push({
      order_id: orderRows[n % 150].id,
      product_id: product.id,
      quantity: 1 + (n % 3),
      unit_price: product.price,
    })
  }
  // chunked: PostgREST rejects very large payloads on some plans
  for (let i = 0; i < items.length; i += 200) {
    const { error } = await db.from('order_items').insert(items.slice(i, i + 200))
    if (error) throw error
  }

  // empty public bucket, mirrors the product-images shape
  const { error: bucketErr } = await db.storage.createBucket('product-images', {
    public: true,
  })
  if (bucketErr && !`${bucketErr.message}`.includes('already exists')) {
    console.warn(`bucket: ${bucketErr.message}`)
  }

  console.log('done: 30 users, 30 customers, 60 products, 150 orders, 520 items')
  console.log('demo login: trailhead+demo@example.com / trailhead-demo-1')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
