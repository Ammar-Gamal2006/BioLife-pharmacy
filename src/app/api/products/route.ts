import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { productQuerySchema, createProductSchema } from '@/lib/validations/product'
import { sanitizeText, sanitizeArray, generateSlug } from '@/lib/security/sanitize'

/**
 * GET /api/products
 * List products with search, filter, sort, and pagination.
 * Public endpoint — no auth required.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const params = productQuerySchema.parse(Object.fromEntries(searchParams))

    const supabase = await createClient()
    const { page, perPage, search, category, minPrice, maxPrice, sort, featured } = params
    const offset = (page - 1) * perPage

    // Build query
    let query = supabase
      .from('products')
      .select('*, category:categories(id, name, slug)', { count: 'exact' })

    // Search filter (Arabic trigram search)
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Category filter (by slug or id)
    if (category) {
      // Check if it's a UUID (id) or a slug
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category)
      if (isUuid) {
        query = query.eq('category_id', category)
      } else {
        // Filter by category slug — need a subquery
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', category)
          .single()
        if (cat) {
          query = query.eq('category_id', cat.id)
        }
      }
    }

    // Price range filter
    if (minPrice !== undefined) {
      query = query.gte('price', minPrice)
    }
    if (maxPrice !== undefined) {
      query = query.lte('price', maxPrice)
    }

    // Featured filter
    if (featured !== undefined) {
      query = query.eq('featured', featured)
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query = query.order('price', { ascending: true })
        break
      case 'price_desc':
        query = query.order('price', { ascending: false })
        break
      case 'oldest':
        query = query.order('created_at', { ascending: true })
        break
      case 'name_asc':
        query = query.order('name', { ascending: true })
        break
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false })
        break
    }

    // Pagination
    query = query.range(offset, offset + perPage - 1)

    const { data, count, error } = await query

    if (error) {
      console.error('[Products API] List error:', error.message)
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء جلب المنتجات' },
        { status: 500 }
      )
    }

    const totalCount = count || 0
    return NextResponse.json({
      success: true,
      data: data || [],
      totalCount,
      totalPages: Math.ceil(totalCount / perPage),
      currentPage: page,
      perPage,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: 'بيانات الطلب غير صحيحة' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/products
 * Create a new product. Admin only.
 */
export async function POST(request: Request) {
  try {
    await requireAdmin()

    const body = await request.json()
    const result = createProductSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0].message },
        { status: 400 }
      )
    }

    const data = result.data
    const supabase = await createClient()

    // Sanitize inputs
    const sanitizedData = {
      name: sanitizeText(data.name, 200),
      slug: generateSlug(data.name),
      description: data.description ? sanitizeText(data.description, 5000) : null,
      benefits: data.benefits ? sanitizeArray(data.benefits, 500) : [],
      ingredients: data.ingredients ? sanitizeText(data.ingredients, 2000) : null,
      usage_instructions: data.usage_instructions ? sanitizeText(data.usage_instructions, 2000) : null,
      price: data.price,
      old_price: data.old_price ?? null,
      stock: data.stock,
      images: data.images || [],
      category_id: data.category_id,
      featured: data.featured ?? false,
      is_new: data.is_new ?? false,
    }

    const { data: product, error } = await supabase
      .from('products')
      .insert(sanitizedData)
      .select('*, category:categories(id, name, slug)')
      .single()

    if (error) {
      console.error('[Products API] Create error:', error.message)
      if (error.code === '23505') {
        return NextResponse.json(
          { success: false, error: 'يوجد منتج بنفس الاسم بالفعل' },
          { status: 409 }
        )
      }
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء إنشاء المنتج' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: product }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}
