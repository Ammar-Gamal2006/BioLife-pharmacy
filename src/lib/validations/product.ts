import { z } from 'zod'

export const createProductSchema = z.object({
  name: z.string().min(2, 'اسم المنتج يجب أن يكون حرفين على الأقل').max(200),
  description: z.string().max(5000).optional(),
  benefits: z.array(z.string().max(500)).max(20).min(1, 'يجب إضافة فائدة واحدة على الأقل'),
  ingredients: z.string().max(2000).optional(),
  usage_instructions: z.string().min(5, 'يرجى كتابة طريقة الاستخدام بشكل واضح').max(2000),
  price: z.number().min(0, 'السعر يجب أن يكون 0 أو أكثر'),
  old_price: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0, 'المخزون يجب أن يكون 0 أو أكثر'),
  images: z.array(z.string().url()).max(10).optional(),
  category_id: z.string().uuid('معرف القسم غير صحيح'),
  featured: z.boolean().optional(),
  is_new: z.boolean().optional(),
})

export const updateProductSchema = createProductSchema.partial()

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().max(200).optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest', 'oldest', 'name_asc', 'rating']).default('newest'),
  featured: z.coerce.boolean().optional(),
})

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type ProductQueryInput = z.infer<typeof productQuerySchema>
