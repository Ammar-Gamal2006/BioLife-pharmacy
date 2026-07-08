import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { createCategorySchema } from '@/lib/validations/category'
import { sanitizeText, generateSlug } from '@/lib/security/sanitize'

/**
 * GET /api/categories
 * List all categories. Public endpoint.
 */
export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء جلب الأقسام' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: data || [] })
  } catch {
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/categories
 * Create a new category. Admin only.
 */
export async function POST(request: Request) {
  try {
    await requireAdmin()

    const body = await request.json()
    const result = createCategorySchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0].message },
        { status: 400 }
      )
    }

    const data = result.data
    const supabase = await createClient()

    const { data: category, error } = await supabase
      .from('categories')
      .insert({
        name: sanitizeText(data.name, 100),
        slug: generateSlug(data.name),
        description: data.description ? sanitizeText(data.description, 500) : null,
        image_url: data.image_url ?? null,
        parent_id: data.parent_id ?? null,
        sort_order: data.sort_order ?? 0,
      })
      .select()
      .single()

    if (error) {
      console.error('[Categories API] Create error:', error.message)
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء إنشاء القسم' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: category }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}
