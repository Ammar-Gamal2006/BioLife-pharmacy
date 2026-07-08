import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/guards'
import fs from 'fs'
import path from 'path'

const filePath = path.join(process.cwd(), 'src/data/shipping.json')

export async function GET() {
  try {
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: true, data: { "أسيوط": 30, "المنيا": 40, "سوهاج": 40, "قنا": 50, "القاهرة": 80, "الجيزة": 80, "الإسكندرية": 100, "default": 80 } })
    }
    const fileContents = fs.readFileSync(filePath, 'utf8')
    const data = JSON.parse(fileContents)
    return NextResponse.json({ success: true, data })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'فشل في قراءة بيانات الشحن' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
    const newRates = await request.json()
    
    // Ensure data directory exists
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    fs.writeFileSync(filePath, JSON.stringify(newRates, null, 2), 'utf8')
    return NextResponse.json({ success: true, message: 'تم حفظ أسعار الشحن بنجاح' })
  } catch (error) {
    if (error instanceof Response) return error
    return NextResponse.json({ success: false, error: 'فشل في تحديث بيانات الشحن' }, { status: 500 })
  }
}
