import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const addToWishlistSchema = z.object({
  product_id: z.string().uuid(),
})

/**
 * GET /api/wishlist — Get user's wishlist items
 */
export async function GET() {
  try {
    const user = await requireAuth()
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, product:products(id, name, slug, price, old_price, stock, images)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء جلب المفضلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * POST /api/wishlist — Add item to wishlist
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const result = addToWishlistSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { product_id } = result.data
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('wishlist_items')
      .insert({ user_id: user.id, product_id })
      .select('*, product:products(id, name, slug, price, old_price, stock, images)')
      .single()

    if (error) {
      // Ignore unique constraint violations (already in wishlist)
      if (error.code === '23505') {
         return NextResponse.json({ success: true, message: 'المنتج موجود بالفعل في المفضلة' })
      }
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء إضافة المنتج للمفضلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
