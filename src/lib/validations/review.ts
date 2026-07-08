import { z } from 'zod'

export const createReviewSchema = z.object({
  product_id: z.string().uuid('معرف المنتج غير صحيح'),
  rating: z.number().int().min(1, 'التقييم يجب أن يكون 1 على الأقل').max(5, 'التقييم يجب أن يكون 5 كحد أقصى'),
  comment: z.string().max(2000, 'التعليق لا يمكن أن يتجاوز 2000 حرف').optional(),
})

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(2000).optional(),
})

export type CreateReviewInput = z.infer<typeof createReviewSchema>
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>
