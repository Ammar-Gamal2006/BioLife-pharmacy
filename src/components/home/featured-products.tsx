"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Heart, ShoppingCart, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"

interface Product {
  id: string
  name: string
  category_id: string
  category: { id: string, name: string, slug: string }
  price: number
  old_price: number | null
  stock: number
  images: string[]
  is_new: boolean
  featured: boolean
  average_rating?: number
  review_count?: number
}

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/products?featured=true&perPage=4')
        const json = await res.json()
        if (json.success) {
          setProducts(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch featured products", err)
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return (
    <section className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold mb-4"
            >
              اكتشف الأفضل
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground"
            >
              تشكيلة مختارة من أفضل المنتجات جودة وطلباً
            </motion.p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            لا توجد منتجات مميزة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group bg-card rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {product.is_new && (
                    <div className="absolute top-3 right-3 z-10 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                      جديد
                    </div>
                  )}
                  {product.old_price && (
                    <div className="absolute top-3 right-3 z-10 bg-destructive text-destructive-foreground text-xs font-bold px-3 py-1 rounded-full">
                      تخفيض
                    </div>
                  )}

                  <button
                    onClick={(e) => { 
                      e.preventDefault(); 
                      toggleWishlist({ 
                        id: product.id, 
                        name: product.name, 
                        price: product.price, 
                        image: product.images?.[0] || '', 
                        old_price: product.old_price || undefined, 
                        category: product.category?.name 
                      }); 
                    }}
                    className={`absolute top-3 left-3 z-10 w-9 h-9 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm ${isInWishlist(product.id) ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}
                  >
                    <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                  </button>

                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${product.images?.[0] || 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=400'})` }}
                  />
                </div>
                
                <div className="p-5 flex flex-col flex-1">
                  <span className="text-xs text-primary font-medium mb-2 block">{product.category?.name}</span>
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-bold text-lg mb-2 hover:text-primary transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>

                  
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-black text-lg">
                        {product.price} ج.م
                      </span>
                      {product.old_price && (
                        <span className="text-xs text-muted-foreground line-through">
                          {product.old_price} ج.م
                        </span>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => addToCart({ id: product.id, name: product.name, price: product.price, image: product.images?.[0] || '' })}
                      disabled={product.stock <= 0}
                      className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors group/btn disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        
        <div className="mt-12 flex justify-center">
          <Link 
            href="/shop" 
            className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-primary text-primary px-8 text-sm font-bold transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            عرض جميع المنتجات
          </Link>
        </div>
      </div>
    </section>
  )
}
