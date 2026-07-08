"use client"

import { motion } from "framer-motion"
import { ShieldCheck, Truck, Headphones, BadgeDollarSign } from "lucide-react"

const features = [
  {
    title: "منتجات أصلية",
    description: "جميع منتجاتنا أصلية 100% ومعتمدة من الجهات المختصة لضمان جودتها وفعاليتها.",
    icon: ShieldCheck,
  },
  {
    title: "توصيل سريع",
    description: "نوفر خدمة توصيل سريعة وآمنة لجميع المحافظات لضمان وصول طلبك في أسرع وقت.",
    icon: Truck,
  },
  {
    title: "دعم احترافي",
    description: "فريق دعم عملاء متخصص متواجد للرد على استفساراتكم ومساعدتكم على مدار الساعة.",
    icon: Headphones,
  },
  {
    title: "أسعار مناسبة",
    description: "نقدم أفضل الأسعار التنافسية في السوق مع عروض وتخفيضات مستمرة لعملائنا.",
    icon: BadgeDollarSign,
  }
]

export function WhyChooseUs() {
  return (
    <section className="py-20 bg-background border-t">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            لماذا تختار <span className="text-primary">متجرنا؟</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            نحن نلتزم بتقديم أفضل تجربة تسوق لك من خلال مجموعة من المزايا التي تجعلنا خيارك الأول
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-lg transition-all text-center group flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors group-hover:scale-110 duration-300">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
