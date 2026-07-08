import { z } from 'zod'

export const createOrderSchema = z.object({
  shipping_full_name: z.string().min(2, 'الاسم الكامل مطلوب').max(200),
  shipping_phone: z.string().min(10, 'رقم الهاتف غير صحيح').max(15),
  shipping_governorate: z.string().min(1, 'المحافظة مطلوبة').max(100),
  shipping_city: z.string().min(1, 'المدينة مطلوبة').max(100),
  shipping_address: z.string().min(5, 'العنوان التفصيلي مطلوب').max(500),
  notes: z.string().max(1000).optional(),
  payment_method: z.enum(['cod', 'vodafone'], { 
    error: 'طريقة الدفع غير صحيحة' 
  }),
  vodafone_sender_phone: z.string().min(10).max(15).optional(),
  items: z.array(z.object({
    product_id: z.string().uuid('معرف المنتج غير صحيح'),
    quantity: z.number().int().min(1, 'الكمية يجب أن تكون 1 على الأقل'),
  })).min(1, 'يجب إضافة منتج واحد على الأقل'),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'completed', 'cancelled'], {
    error: 'حالة الطلب غير صحيحة'
  }),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
