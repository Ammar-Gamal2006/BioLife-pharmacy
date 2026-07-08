import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const customerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().optional()
})

/**
 * GET /api/admin/customers
 * Get list of customers (Admin only).
 */
export async function GET(request: Request) {
  try {
    await requireAdmin()
    const { searchParams } = new URL(request.url)
    const params = customerQuerySchema.parse(Object.fromEntries(searchParams))
    const offset = (params.page - 1) * params.perPage

    const supabase = await createClient()

    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .eq('role', 'customer')

    if (params.search) {
      query = query.or(`full_name.ilike.%${params.search}%,phone.ilike.%${params.search}%`)
    }

    query = query.order('created_at', { ascending: false }).range(offset, offset + params.perPage - 1)

    const { data, count, error } = await query

    if (error) {
      return NextResponse.json({ success: false, error: 'حدث خطأ أثناء جلب العملاء' }, { status: 500 })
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
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
