"use client"

import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"

const reviews = [
  {
    id: 1,
    name: "أحمد محمود",
    role: "عميل منتظم",
    rating: 5,
    review: "تجربة ممتازة! المنتجات وصلت في الموعد المحدد والجودة تفوق التوقعات. سأقوم بالطلب مرة أخرى بالتأكيد.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
  },
  {
    id: 2,
    name: "سارة عبد الله",
    role: "مشتري معتمد",
    rating: 5,
    review: "أفضل متجر للأعشاب الطبيعية. الزيوت نقية جداً وخدمة العملاء احترافية وساعدتني في اختيار المنتج المناسب.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop",
  },
  {
    id: 3,
    name: "محمد كمال",
    role: "صاحب مزرعة",
    rating: 4,
    review: "المنتجات الزراعية والأسمدة ممتازة وساهمت في تحسين المحصول بشكل ملحوظ. أسعار الجملة تنافسية جداً.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
  }
]

export function Testimonials() {
  return (
    <section className="py-20 bg-secondary/30 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            ماذا يقول <span className="text-primary">عملاؤنا</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            نفخر بثقة عملائنا ونسعى دائماً لتقديم أفضل تجربة تسوق لهم
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-card p-8 rounded-2xl border shadow-sm relative z-10"
            >
              <Quote className="absolute top-6 left-6 w-12 h-12 text-primary/10 -z-10 rotate-180" />
              
              <div className="flex text-amber-400 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < review.rating ? 'fill-current' : ''}`} />
                ))}
              </div>
              
              <p className="text-muted-foreground leading-relaxed mb-8 relative z-10">
                &quot;{review.review}&quot;
              </p>
              
              <div className="flex items-center gap-4 mt-auto">
                <img 
                  src={review.image} 
                  alt={review.name} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-primary/20"
                />
                <div>
                  <h4 className="font-bold text-foreground">{review.name}</h4>
                  <span className="text-xs text-muted-foreground">{review.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
