import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const addToCartSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.number().int().min(1).default(1),
})

/**
 * GET /api/cart — Get user's cart items with product details.
 */
export async function GET() {
  try {
    const user = await requireAuth()
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(id, name, slug, price, old_price, stock, images)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء جلب السلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * POST /api/cart — Add item to cart (upsert: if exists, increment quantity).
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const result = addToCartSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { product_id, quantity } = result.data
    const supabase = await createClient()

    // Check if item already exists in cart
    const { data: existing } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', product_id)
      .single()

    if (existing) {
      // Update quantity
      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .select('*, product:products(id, name, slug, price, old_price, stock, images)')
        .single()

      if (error) {
        return NextResponse.json({ success: false, error: 'حدث خطأ أثناء تحديث السلة' }, { status: 500 })
      }
      return NextResponse.json({ success: true, data })
    }

    // Insert new item
    const { data, error } = await supabase
      .from('cart_items')
      .insert({ user_id: user.id, product_id, quantity })
      .select('*, product:products(id, name, slug, price, old_price, stock, images)')
      .single()

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء إضافة المنتج للسلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * DELETE /api/cart — Clear entire cart.
 */
export async function DELETE() {
  try {
    const user = await requireAuth()
    const supabase = await createClient()

    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء مسح السلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'تم مسح السلة بنجاح' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
