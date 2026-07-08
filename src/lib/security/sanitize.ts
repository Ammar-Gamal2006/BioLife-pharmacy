/**
 * Input sanitization utilities to prevent XSS and injection attacks.
 * All user-generated text should pass through these functions before storage.
 */

/**
 * Strip HTML tags from a string to prevent XSS.
 * Preserves the text content but removes all HTML elements.
 */
export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '')
}

/**
 * Escape HTML special characters to prevent XSS when rendering.
 */
export function escapeHtml(input: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  }
  return input.replace(/[&<>"'/]/g, (char) => map[char] || char)
}

/**
 * Sanitize user text input:
 * 1. Trim whitespace
 * 2. Strip HTML tags
 * 3. Normalize whitespace (collapse multiple spaces)
 * 4. Limit length
 */
export function sanitizeText(input: string, maxLength = 5000): string {
  if (!input || typeof input !== 'string') return ''

  let sanitized = input.trim()
  sanitized = stripHtml(sanitized)
  sanitized = sanitized.replace(/\s+/g, ' ') // Collapse multiple spaces
  sanitized = sanitized.slice(0, maxLength)

  return sanitized
}

/**
 * Sanitize a slug (URL-safe string).
 * Allows only lowercase letters, numbers, hyphens, and Arabic characters.
 */
export function sanitizeSlug(input: string): string {
  if (!input || typeof input !== 'string') return ''

  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')          // Replace spaces with hyphens
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, '') // Allow Arabic + Latin alphanumeric + hyphens
    .replace(/-+/g, '-')           // Collapse multiple hyphens
    .replace(/^-|-$/g, '')         // Remove leading/trailing hyphens
}

/**
 * Generate a slug from a product/category name.
 * Uses Arabic-friendly slug generation.
 */
export function generateSlug(name: string): string {
  const base = sanitizeSlug(name)
  // Add a short random suffix to ensure uniqueness
  const suffix = Math.random().toString(36).substring(2, 7)
  return `${base}-${suffix}`
}

/**
 * Sanitize an array of strings.
 */
export function sanitizeArray(arr: unknown[], maxLength = 1000): string[] {
  if (!Array.isArray(arr)) return []
  return arr
    .filter((item): item is string => typeof item === 'string')
    .map((item) => sanitizeText(item, maxLength))
}

/**
 * Whitelist allowed fields from an object to prevent mass assignment attacks.
 * Only returns fields that are in the allowedFields list.
 */
export function whitelistFields<T extends Record<string, unknown>>(
  data: T,
  allowedFields: string[]
): Partial<T> {
  const result: Partial<T> = {}
  for (const field of allowedFields) {
    if (field in data) {
      (result as Record<string, unknown>)[field] = data[field]
    }
  }
  return result
}
