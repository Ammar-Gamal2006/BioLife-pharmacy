import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * DELETE /api/wishlist/[id] — Remove item from wishlist (id is product_id here to make it easier for frontend)
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const { id: product_id } = await params
    const supabase = await createClient()

    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('product_id', product_id)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء حذف المنتج من المفضلة' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'تم الحذف من المفضلة بنجاح' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
