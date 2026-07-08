import { z } from 'zod'

export const createCategorySchema = z.object({
  name: z.string().min(2, 'اسم القسم يجب أن يكون حرفين على الأقل').max(100),
  description: z.string().max(500).optional(),
  image_url: z.string().url().optional().nullable(),
  parent_id: z.string().uuid().optional().nullable(),
  sort_order: z.number().int().min(0).optional(),
})

export const updateCategorySchema = createCategorySchema.partial()

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
