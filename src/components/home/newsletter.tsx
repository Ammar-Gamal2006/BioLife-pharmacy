"use client"

import { motion } from "framer-motion"
import { Send } from "lucide-react"

export function Newsletter() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-primary text-primary-foreground rounded-3xl p-8 md:p-16 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12"
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3"></div>

          <div className="md:w-1/2 relative z-10 text-center md:text-right">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              اشترك في نشرتنا البريدية
            </h2>
            <p className="text-primary-foreground/80 text-lg leading-relaxed">
              احصل على أحدث العروض والخصومات، وكن أول من يعلم بوصول المنتجات الجديدة والنصائح الصحية.
            </p>
          </div>

          <div className="md:w-1/2 w-full relative z-10">
            <form className="flex flex-col sm:flex-row gap-3">
              <input 
                type="email" 
                placeholder="أدخل بريدك الإلكتروني هنا..." 
                className="flex-1 h-14 rounded-xl px-6 text-foreground bg-background focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
                required
              />
              <button 
                type="submit" 
                className="h-14 bg-accent text-accent-foreground font-bold px-8 rounded-xl flex items-center justify-center gap-2 hover:bg-background transition-colors shadow-md"
              >
                <span>اشترك الآن</span>
                <Send className="w-4 h-4 mr-1 rotate-180" />
              </button>
            </form>
            <p className="text-xs text-primary-foreground/60 mt-4 text-center md:text-right">
              نحن نحترم خصوصيتك. لن نقوم بمشاركة بريدك الإلكتروني مع أي طرف ثالث.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
