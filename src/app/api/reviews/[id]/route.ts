import { createClient } from '@/lib/supabase/server'
import { requireAuth, isAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { updateReviewSchema } from '@/lib/validations/review'
import { sanitizeText } from '@/lib/security/sanitize'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * PUT /api/reviews/[id]
 * Edit a review. User must own it.
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const body = await request.json()
    const result = updateReviewSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { rating, comment } = result.data
    const supabase = await createClient()

    const updateData: any = {}
    if (rating !== undefined) updateData.rating = rating
    if (comment !== undefined) updateData.comment = sanitizeText(comment)

    const { data, error } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', user.id) // Ensure ownership
      .select('*, profile:profiles(full_name, avatar_url)')
      .single()

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء تعديل التقييم' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * DELETE /api/reviews/[id]
 * Delete a review. User must own it OR be an admin.
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const user = await requireAuth()
    const isUserAdmin = await isAdmin()
    const { id } = await params
    const supabase = await createClient()

    let query = supabase.from('reviews').delete().eq('id', id)
    
    if (!isUserAdmin) {
      query = query.eq('user_id', user.id)
    }

    const { error } = await query

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء حذف التقييم' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'تم حذف التقييم بنجاح' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
