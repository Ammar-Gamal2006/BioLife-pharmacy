"use client"

import { motion } from "framer-motion"
import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-secondary/30 pt-16 md:pt-24 lg:pt-32 pb-16 md:pb-24 lg:pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[1.2] mb-6">
              متجرك الموثوق للأعشاب والأدوية ومستحضرات التجميل والمنتجات الزراعية
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
              نوفر منتجات عالية الجودة في مكان واحد مع خدمة موثوقة وسريعة. نعتني بصحتك، وبيئتك، وكل ما يهمك.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                href="/shop" 
                className="inline-flex h-14 items-center justify-center rounded-xl bg-primary px-8 text-base font-bold text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                تسوق الآن
              </Link>
              <Link 
                href="/#categories" 
                className="inline-flex h-14 items-center justify-center rounded-xl border border-input bg-background px-8 text-base font-bold shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                استكشف المنتجات
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative lg:h-[500px] flex justify-center items-center"
          >
            <div className="relative w-full max-w-lg aspect-square rounded-full overflow-hidden border-8 border-background shadow-2xl flex items-center justify-center">
               <div className="absolute inset-0 bg-[url('/hero-new.png')] bg-cover bg-center"></div>
            </div>
            
            {/* Decorative elements */}
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute top-10 right-10 bg-background p-4 rounded-2xl shadow-xl border"
            >
              <span className="text-2xl">🌿</span>
            </motion.div>
            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute bottom-10 left-10 bg-background p-4 rounded-2xl shadow-xl border"
            >
              <span className="text-2xl">💊</span>
            </motion.div>
          </motion.div>
          
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10"></div>
    </section>
  )
}
