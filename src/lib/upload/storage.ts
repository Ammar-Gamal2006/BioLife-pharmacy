import { createClient } from '@/lib/supabase/server'

/** Allowed image MIME types */
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Allowed file extensions */
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

/** Maximum file size in bytes (5MB) */
const MAX_FILE_SIZE = 5 * 1024 * 1024

/** Storage bucket name */
const BUCKET_NAME = 'product-images'

interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

/**
 * Validate an image file before uploading.
 */
function validateImageFile(file: File): string | null {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return `حجم الملف كبير جداً. الحد الأقصى هو ${MAX_FILE_SIZE / (1024 * 1024)} ميجابايت`
  }

  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'نوع الملف غير مدعوم. الأنواع المسموحة: JPG, PNG, WebP'
  }

  // Check extension
  const fileName = file.name.toLowerCase()
  const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext))
  if (!hasValidExtension) {
    return 'امتداد الملف غير مدعوم. الامتدادات المسموحة: .jpg, .jpeg, .png, .webp'
  }

  return null // No errors
}

/**
 * Generate a safe, unique filename for storage.
 * Prevents path traversal by using a UUID.
 */
function generateSafeFileName(originalName: string): string {
  const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg'
  // Use crypto UUID to generate unique names
  const uniqueId = crypto.randomUUID()
  return `${uniqueId}.${extension}`
}

/**
 * Upload an image file to Supabase Storage.
 * Validates the file, generates a unique name, and returns the public URL.
 */
export async function uploadImage(file: File, folder = 'products'): Promise<UploadResult> {
  // Validate
  const validationError = validateImageFile(file)
  if (validationError) {
    return { success: false, error: validationError }
  }

  const supabase = await createClient()

  // Generate safe file path
  const fileName = generateSafeFileName(file.name)
  const filePath = `${folder}/${fileName}`

  // Upload to Supabase Storage
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error('[Storage] Upload error:', error.message)
    return { success: false, error: 'حدث خطأ أثناء رفع الصورة. يرجى المحاولة مرة أخرى.' }
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath)

  return { success: true, url: urlData.publicUrl }
}

/**
 * Delete an image from Supabase Storage.
 * Used when replacing product images.
 */
export async function deleteImage(imageUrl: string): Promise<boolean> {
  const supabase = await createClient()

  // Extract the file path from the URL
  try {
    const url = new URL(imageUrl)
    const pathParts = url.pathname.split(`/storage/v1/object/public/${BUCKET_NAME}/`)
    if (pathParts.length < 2) return false

    const filePath = pathParts[1]

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath])

    if (error) {
      console.error('[Storage] Delete error:', error.message)
      return false
    }

    return true
  } catch {
    return false
  }
}
