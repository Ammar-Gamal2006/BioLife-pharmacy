import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guards'
import { NextResponse } from 'next/server'

/**
 * GET /api/admin/analytics
 * Get dashboard analytics for admin.
 */
export async function GET() {
  try {
    await requireAdmin()
    const supabase = await createClient()

    // Run queries in parallel for better performance
    const [
      { count: totalOrders },
      { count: completedOrders },
      { count: pendingOrders },
      { count: customersCount },
      { count: productsCount },
      { data: revenueData },
      { data: lowStockProducts },
      { data: bestSellingProducts }, // From RPC
      { data: salesByCategory } // From RPC
    ] = await Promise.all([
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('orders').select('*', { count: 'exact', head: true }).in('status', ['pending', 'processing']),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('total').eq('status', 'completed'),
      supabase.from('products').select('id, name, stock').lte('stock', 10).order('stock', { ascending: true }).limit(5),
      supabase.rpc('get_best_selling_products', { limit_count: 5 }), // Needs SQL migration for this RPC
      supabase.rpc('get_sales_by_category') // Needs SQL migration for this RPC
    ])

    const totalRevenue = revenueData?.reduce((sum, order) => sum + Number(order.total), 0) || 0

    return NextResponse.json({
      success: true,
      data: {
        totalOrders: totalOrders || 0,
        completedOrders: completedOrders || 0,
        pendingOrders: pendingOrders || 0,
        totalRevenue,
        customersCount: customersCount || 0,
        productsCount: productsCount || 0,
        lowStockProducts: lowStockProducts || [],
        bestSellingProducts: bestSellingProducts || [],
        salesByCategory: salesByCategory || []
      }
    })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
