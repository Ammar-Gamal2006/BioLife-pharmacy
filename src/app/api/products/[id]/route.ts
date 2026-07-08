import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { updateProductSchema } from '@/lib/validations/product'
import { sanitizeText, sanitizeArray, generateSlug } from '@/lib/security/sanitize'
import { deleteImage } from '@/lib/upload/storage'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * GET /api/products/[id]
 * Get a single product with category, average rating, and review count.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Fetch product with category
    const { data: product, error } = await supabase
      .from('products')
      .select('*, category:categories(id, name, slug)')
      .eq('id', id)
      .single()

    if (error || !product) {
      return NextResponse.json(
        { success: false, error: 'المنتج غير موجود' },
        { status: 404 }
      )
    }

    // Fetch aggregated review stats separately to avoid N+1
    const { data: reviewStats } = await supabase
      .rpc('get_product_review_stats', { p_product_id: id })

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        average_rating: reviewStats?.[0]?.avg_rating ?? null,
        review_count: reviewStats?.[0]?.review_count ?? 0,
      },
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/products/[id]
 * Update a product. Admin only.
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin()
    const { id } = await params

    const body = await request.json()
    const result = updateProductSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0].message },
        { status: 400 }
      )
    }

    const data = result.data
    const supabase = await createClient()

    // Build update object with sanitized fields
    const updateData: Record<string, unknown> = {}
    if (data.name !== undefined) {
      updateData.name = sanitizeText(data.name, 200)
      updateData.slug = generateSlug(data.name)
    }
    if (data.description !== undefined) updateData.description = sanitizeText(data.description || '', 5000)
    if (data.benefits !== undefined) updateData.benefits = sanitizeArray(data.benefits || [], 500)
    if (data.ingredients !== undefined) updateData.ingredients = sanitizeText(data.ingredients || '', 2000)
    if (data.usage_instructions !== undefined) updateData.usage_instructions = sanitizeText(data.usage_instructions || '', 2000)
    if (data.price !== undefined) updateData.price = data.price
    if (data.old_price !== undefined) updateData.old_price = data.old_price
    if (data.stock !== undefined) updateData.stock = data.stock
    if (data.images !== undefined) updateData.images = data.images
    if (data.category_id !== undefined) updateData.category_id = data.category_id
    if (data.featured !== undefined) updateData.featured = data.featured
    if (data.is_new !== undefined) updateData.is_new = data.is_new

    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select('*, category:categories(id, name, slug)')
      .single()

    if (error) {
      console.error('[Products API] Update error:', error.message)
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء تحديث المنتج' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, data: product })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/products/[id]
 * Delete a product and its images. Admin only.
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin()
    const { id } = await params
    const supabase = await createClient()

    // Get product images before deleting
    const { data: product } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .single()

    // Delete the product
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('[Products API] Delete error:', error.message)
      return NextResponse.json(
        { success: false, error: 'حدث خطأ أثناء حذف المنتج' },
        { status: 500 }
      )
    }

    // Clean up images from storage
    if (product?.images && Array.isArray(product.images)) {
      await Promise.allSettled(
        product.images.map((imageUrl: string) => deleteImage(imageUrl))
      )
    }

    return NextResponse.json({ success: true, message: 'تم حذف المنتج بنجاح' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json(
      { success: false, error: 'حدث خطأ غير متوقع' },
      { status: 500 }
    )
  }
}
