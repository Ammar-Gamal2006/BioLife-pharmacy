"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Leaf, Pill, Tractor } from "lucide-react"

const categories = [
  {
    title: "الأعشاب الطبية والزيوت الطبيعية",
    description: "الأعشاب الطبية، الزيوت الطبيعية، والخلطات العشبية الأصيلة.",
    icon: Leaf,
    href: "/shop?category=أعشاب طبية&category=زيوت طبيعية",
    color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    image: "/category_herbs.png"
  },
  {
    title: "الأدوية ومستحضرات التجميل",
    description: "الأدوية، الفيتامينات، منتجات التجميل، والمكملات الغذائية المعتمدة.",
    icon: Pill,
    href: "/shop?category=أدوية&category=مكملات غذائية&category=منتجات تجميل",
    color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    image: "/category_pharmacy_beauty.png"
  },
  {
    title: "المنتجات البيطرية والزراعية",
    description: "الأدوية البيطرية، الأسمدة، المبيدات، والمستلزمات الزراعية.",
    icon: Tractor,
    href: "/shop?category=أسمدة ومبيدات&category=مستلزمات بيطرية",
    color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    image: "/category_veterinary_v2.png"
  }
]

export function MainCategories() {
  return (
    <section id="categories" className="py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            تسوق حسب القسم
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            مجموعة واسعة من المنتجات الطبيعية والطبية والزراعية المختارة بعناية لتلبية جميع احتياجاتك
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Link href={category.href} className="group block h-full">
                <div className="relative rounded-2xl overflow-hidden bg-card border shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
                  {/* Image Container */}
                  <div className="relative h-48 w-full overflow-hidden bg-muted">
                    <div 
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url(${category.image})` }}
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  </div>
                  
                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1 relative">
                    <div className={`absolute -top-10 right-6 w-14 h-14 rounded-2xl ${category.color} flex items-center justify-center shadow-lg border-4 border-card transition-transform group-hover:scale-110`}>
                      <category.icon className="w-6 h-6" />
                    </div>
                    
                    <h3 className="text-xl font-bold mt-4 mb-2 group-hover:text-primary transition-colors">
                      {category.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 flex-1">
                      {category.description}
                    </p>
                    
                    <div className="flex items-center text-primary font-bold text-sm mt-auto">
                      <span>استكشف المنتجات</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 -rotate-180 transition-transform group-hover:-translate-x-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        
      </div>
    </section>
  )
}
