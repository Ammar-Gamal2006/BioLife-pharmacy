/**
 * Simple in-memory rate limiter.
 * Tracks request counts per identifier (usually IP or user ID) within a time window.
 * 
 * Note: This is suitable for single-instance deployments.
 * For multi-instance production, use Redis or Upstash.
 */

interface RateLimitEntry {
  count: number
  resetTime: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

// Clean up expired entries every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 5 * 60 * 1000)

interface RateLimitConfig {
  /** Maximum number of requests allowed in the window */
  maxRequests: number
  /** Time window in seconds */
  windowSeconds: number
}

/** Pre-configured rate limit profiles */
export const RATE_LIMITS = {
  login: { maxRequests: 5, windowSeconds: 60 } as RateLimitConfig,
  register: { maxRequests: 3, windowSeconds: 60 } as RateLimitConfig,
  passwordReset: { maxRequests: 3, windowSeconds: 60 } as RateLimitConfig,
  reviewSubmission: { maxRequests: 5, windowSeconds: 60 } as RateLimitConfig,
  orderCreation: { maxRequests: 3, windowSeconds: 60 } as RateLimitConfig,
  apiGeneral: { maxRequests: 60, windowSeconds: 60 } as RateLimitConfig,
} as const

/**
 * Check if a request should be rate limited.
 * @param identifier - Unique identifier (e.g., IP address, user ID)
 * @param action - The action being rate limited (e.g., 'login', 'register')
 * @param config - Rate limit configuration
 * @returns Object with `allowed` boolean and optional `retryAfter` seconds
 */
export function checkRateLimit(
  identifier: string,
  action: string,
  config: RateLimitConfig
): { allowed: boolean; retryAfter?: number } {
  const key = `${action}:${identifier}`
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  // No existing entry or window has expired
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + config.windowSeconds * 1000,
    })
    return { allowed: true }
  }

  // Within the window — check count
  if (entry.count >= config.maxRequests) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000)
    return { allowed: false, retryAfter }
  }

  // Increment the counter
  entry.count++
  return { allowed: true }
}

/**
 * Extract client IP from request headers.
 * Works with common proxy headers (Vercel, Cloudflare, etc.)
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') || 'unknown'
}
