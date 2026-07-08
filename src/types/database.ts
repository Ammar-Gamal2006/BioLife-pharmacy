/**
 * Database TypeScript Types
 * Mirrors the PostgreSQL schema in Supabase
 */

// ============ Enums ============

export type UserRole = 'customer' | 'admin'

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled'

export type PaymentMethod = 'cod' | 'vodafone'

// ============ Tables ============

export interface Profile {
  id: string // References auth.users.id
  full_name: string
  phone: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  parent_id: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  benefits: string[] | null
  ingredients: string | null
  usage_instructions: string | null
  price: number
  old_price: number | null
  stock: number
  images: string[]
  category_id: string
  featured: boolean
  is_new: boolean
  created_at: string
  updated_at: string
}

export interface ProductWithCategory extends Product {
  category: Category
  average_rating: number | null
  review_count: number
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  created_at: string
}

export interface CartItemWithProduct extends CartItem {
  product: Product
}

export interface WishlistItem {
  id: string
  user_id: string
  product_id: string
  created_at: string
}

export interface WishlistItemWithProduct extends WishlistItem {
  product: Product
}

export interface Address {
  id: string
  user_id: string
  label: string | null
  full_name: string
  phone: string
  governorate: string
  city: string
  address_detail: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  user_id: string
  order_number: string
  status: OrderStatus
  subtotal: number
  shipping_fee: number
  total: number
  payment_method: PaymentMethod
  vodafone_sender_phone: string | null
  shipping_full_name: string
  shipping_phone: string
  shipping_governorate: string
  shipping_city: string
  shipping_address: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface OrderWithItems extends Order {
  order_items: OrderItemWithProduct[]
  profile: Pick<Profile, 'full_name' | 'phone'>
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  product_image: string | null
  quantity: number
  price_at_purchase: number
  created_at: string
}

export interface OrderItemWithProduct extends OrderItem {
  product: Pick<Product, 'id' | 'name' | 'slug' | 'images'> | null
}

export interface Review {
  id: string
  user_id: string
  product_id: string
  rating: number
  comment: string | null
  created_at: string
  updated_at: string
}

export interface ReviewWithProfile extends Review {
  profile: Pick<Profile, 'full_name' | 'avatar_url'>
}

// ============ API Response Types ============

export interface PaginatedResponse<T> {
  data: T[]
  totalCount: number
  totalPages: number
  currentPage: number
  perPage: number
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// ============ Analytics Types ============

export interface AdminAnalytics {
  totalOrders: number
  completedOrders: number
  pendingOrders: number
  totalRevenue: number
  customersCount: number
  productsCount: number
  lowStockProducts: Pick<Product, 'id' | 'name' | 'stock'>[]
  bestSellingProducts: { product_name: string; total_sold: number }[]
  salesByCategory: { category_name: string; total_revenue: number; order_count: number }[]
}

// ============ Query Parameter Types ============

export interface ProductQueryParams {
  page?: number
  perPage?: number
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'oldest' | 'name_asc' | 'rating'
  featured?: boolean
}

export interface OrderQueryParams {
  page?: number
  perPage?: number
  status?: OrderStatus
}
