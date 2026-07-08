import { createClient } from '@/lib/supabase/server'
import { requireAuth, isAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { updateOrderStatusSchema } from '@/lib/validations/order'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * GET /api/orders/[id]
 * Get order details. Customer must own the order, Admin can see any.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const isUserAdmin = await isAdmin()
    const { id } = await params
    const supabase = await createClient()

    let query = supabase
      .from('orders')
      .select('*, items:order_items(*, product:products(id, name, slug, images))')
      .eq('id', id)

    // Restrict to user if not admin
    if (!isUserAdmin) {
      query = query.eq('user_id', user.id)
    }

    const { data, error } = await query.single()

    if (error || !data) {
      return NextResponse.json({ success: false, error: 'الطلب غير موجود أو غير مصرح لك بمشاهدته' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * PUT /api/orders/[id]
 * Update order status. Admin only.
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await requireAuth() // Need auth
    const isUserAdmin = await isAdmin()
    
    if (!isUserAdmin) {
       return NextResponse.json({ success: false, error: 'غير مصرح' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const result = updateOrderStatusSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { status } = result.data
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء تحديث حالة الطلب' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
