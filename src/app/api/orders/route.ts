import { createClient } from '@/lib/supabase/server'
import { requireAuth, isAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { createOrderSchema } from '@/lib/validations/order'
import { sanitizeText } from '@/lib/security/sanitize'
import { z } from 'zod'

const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['pending', 'processing', 'shipped', 'completed', 'cancelled']).optional(),
})

/**
 * GET /api/orders
 * Customer sees own orders. Admin sees all orders.
 */
export async function GET(request: Request) {
  try {
    const user = await requireAuth()
    const isUserAdmin = await isAdmin()
    const supabase = await createClient()

    const { searchParams } = new URL(request.url)
    const params = orderQuerySchema.parse(Object.fromEntries(searchParams))
    const offset = (params.page - 1) * params.perPage

    let query = supabase
      .from('orders')
      .select('*, items:order_items(*, product:products(id, name, slug, images))', { count: 'exact' })

    // If not admin, restrict to own orders
    if (!isUserAdmin) {
      query = query.eq('user_id', user.id)
    }

    if (params.status) {
      query = query.eq('status', params.status)
    }

    query = query.order('created_at', { ascending: false }).range(offset, offset + params.perPage - 1)

    const { data, count, error } = await query

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء جلب الطلبات' }, { status: 500 })
    }

    const totalCount = count || 0
    return NextResponse.json({
      success: true,
      data: data || [],
      totalCount,
      totalPages: Math.ceil(totalCount / params.perPage),
      currentPage: params.page,
    })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * POST /api/orders
 * Create a new order (Checkout).
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const result = createOrderSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const data = result.data
    const supabase = await createClient()

    // 1. Fetch products to verify stock and calculate total
    const productIds = data.items.map(item => item.product_id)
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price, stock, images')
      .in('id', productIds)

    if (productsError || !products || products.length !== data.items.length) {
      return NextResponse.json({ success: false, error: 'بعض المنتجات غير متوفرة أو غير صحيحة' }, { status: 400 })
    }

    let subtotal = 0
    const orderItemsToInsert = []

    // 2. Verify stock and prepare order items
    for (const item of data.items) {
      const product = products.find(p => p.id === item.product_id)!
      if (product.stock < item.quantity) {
        return NextResponse.json({ success: false, error: `الكمية المطلوبة من ${product.name} غير متوفرة في المخزون` }, { status: 400 })
      }
      subtotal += product.price * item.quantity
      orderItemsToInsert.push({
        product_id: product.id,
        product_name: product.name, // snapshot
        product_image: product.images?.[0] || null, // snapshot
        quantity: item.quantity,
        price_at_purchase: product.price, // snapshot
      })
    }

    const shipping_governorate = sanitizeText(data.shipping_governorate)
    
    let shipping_fee = 80.0
    try {
      const fs = require('fs')
      const path = require('path')
      const filePath = path.join(process.cwd(), 'src/data/shipping.json')
      if (fs.existsSync(filePath)) {
        const fileContents = fs.readFileSync(filePath, 'utf8')
        const rates = JSON.parse(fileContents)
        shipping_fee = rates[shipping_governorate] !== undefined ? rates[shipping_governorate] : (rates["default"] || 80.0)
      }
    } catch(e) {
      console.error("Failed to parse shipping rates", e)
    }

    const total = subtotal + shipping_fee

    // 3. Start a transaction (via RPC since Supabase JS doesn't support transactions easily,
    // OR we can do it sequentially and rely on the database checks)
    // For simplicity, we will do sequential here, but ideally this should be a Postgres function.
    
    // Insert order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'pending',
        subtotal,
        shipping_fee,
        total,
        payment_method: data.payment_method,
        vodafone_sender_phone: data.vodafone_sender_phone ? sanitizeText(data.vodafone_sender_phone) : null,
        shipping_full_name: sanitizeText(data.shipping_full_name),
        shipping_phone: sanitizeText(data.shipping_phone),
        shipping_governorate,
        shipping_city: sanitizeText(data.shipping_city),
        shipping_address: sanitizeText(data.shipping_address),
        notes: data.notes ? sanitizeText(data.notes) : null,
      })
      .select('id, order_number')
      .single()

    if (orderError || !order) {
       return NextResponse.json({ success: false, error: 'حدث خطأ أثناء إنشاء الطلب' }, { status: 500 })
    }

    // Insert order items
    const orderItemsWithOrderId = orderItemsToInsert.map(item => ({
      ...item,
      order_id: order.id,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsWithOrderId)

    if (itemsError) {
       // Cleanup order if items fail
       await supabase.from('orders').delete().eq('id', order.id)
       return NextResponse.json({ success: false, error: 'حدث خطأ أثناء حفظ تفاصيل الطلب' }, { status: 500 })
    }

    // Decrement stock
    for (const item of orderItemsToInsert) {
       // We can use RPC to decrement, or just update. 
       // Note: RPC `decrement_stock` is recommended in prod to avoid race conditions.
       const product = products.find(p => p.id === item.product_id)!
       await supabase.from('products').update({ stock: product.stock - item.quantity }).eq('id', product.id)
    }

    // Clear user's cart
    await supabase.from('cart_items').delete().eq('user_id', user.id)

    return NextResponse.json({ success: true, data: order }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
