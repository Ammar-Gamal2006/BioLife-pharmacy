import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const updateCartSchema = z.object({
  quantity: z.number().int().min(1),
})

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * PUT /api/cart/[id] — Update cart item quantity
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const body = await request.json()
    const result = updateCartSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { quantity } = result.data
    const supabase = await createClient()

    // Verify ownership and update
    const { data, error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', id)
      .eq('user_id', user.id) // Ensure the user owns this item
      .select('*, product:products(id, name, slug, price, old_price, stock, images)')
      .single()

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء تحديث الكمية' }, { status: 500 })
    }

    if (!data) {
       return NextResponse.json({ success: false, error: 'المنتج غير موجود في السلة' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * DELETE /api/cart/[id] — Remove item from cart
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const supabase = await createClient()

    const { error, count } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id) // Ensure ownership

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء حذف المنتج' }, { status: 500 })
    }
    
    // Note: count is only returned if requested, but we can assume success if no error.
    return NextResponse.json({ success: true, message: 'تم حذف المنتج من السلة' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
