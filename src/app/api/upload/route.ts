import { requireAdmin } from '@/lib/auth/guards'
import { uploadImage } from '@/lib/upload/storage'
import { NextResponse } from 'next/server'

/**
 * POST /api/upload
 * Admin only. Uploads an image to Supabase Storage.
 */
export async function POST(request: Request) {
  try {
    await requireAdmin()

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = formData.get('folder') as string || 'products'

    if (!file) {
      return NextResponse.json({ success: false, error: 'لم يتم إرسال أي ملف' }, { status: 400 })
    }

    const result = await uploadImage(file, folder)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true, url: result.url }, { status: 201 })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'حدث خطأ غير متوقع' }, { status: 500 })
  }
}
