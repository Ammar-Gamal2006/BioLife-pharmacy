import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { createReviewSchema } from '@/lib/validations/review'
import { sanitizeText } from '@/lib/security/sanitize'
import { z } from 'zod'

const reviewQuerySchema = z.object({
  product_id: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
})

/**
 * GET /api/reviews
 * Get reviews (can filter by product_id).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const params = reviewQuerySchema.parse(Object.fromEntries(searchParams))
    const offset = (params.page - 1) * params.perPage

    const supabase = await createClient()

    let query = supabase
      .from('reviews')
      .select('*, profile:profiles(full_name, avatar_url)', { count: 'exact' })

    if (params.product_id) {
      query = query.eq('product_id', params.product_id)
    }

    query = query.order('created_at', { ascending: false }).range(offset, offset + params.perPage - 1)

    const { data, count, error } = await query

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء جلب التقييمات' }, { status: 500 })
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
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}

/**
 * POST /api/reviews
 * Add a review for a product.
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    const body = await request.json()
    const result = createReviewSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 })
    }

    const { product_id, rating, comment } = result.data
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        product_id,
        rating,
        comment: comment ? sanitizeText(comment) : null,
      })
      .select('*, profile:profiles(full_name, avatar_url)')
      .single()

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return NextResponse.json({ success: false, error: 'لقد قمت بتقييم هذا المنتج مسبقاً' }, { status: 409 })
      }
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء إضافة التقييم' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
