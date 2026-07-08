"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ShoppingCart, Trash2, Heart, ArrowRight } from "lucide-react"
import { useWishlist } from "@/context/wishlist-context"
import { useCart } from "@/context/cart-context"

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist()
  const { addToCart } = useCart()

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-8">
          <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">الرئيسية</Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium">المفضلة</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-8 flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-current" />
          المنتجات المفضلة
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="bg-card border rounded-2xl p-12 text-center max-w-2xl mx-auto shadow-sm">
            <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
              <Heart className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold mb-4">قائمة المفضلة فارغة</h2>
            <p className="text-muted-foreground mb-8">لم تقم بإضافة أي منتجات إلى المفضلة بعد. تصفح متجرنا واكتشف منتجاتنا المميزة.</p>
            <Link 
              href="/shop" 
              className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground h-12 px-8 rounded-xl font-bold hover:bg-primary/90 transition-all hover:-translate-y-1 shadow-md shadow-primary/20"
            >
              الذهاب للمتجر
              <ArrowRight className="w-5 h-5 rotate-180" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {wishlistItems.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-card rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {product.old_price && (
                    <div className="absolute top-3 right-3 z-10 bg-destructive text-destructive-foreground text-xs font-bold px-3 py-1 rounded-full">
                      تخفيض
                    </div>
                  )}

                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-3 left-3 z-10 w-9 h-9 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center text-red-500 hover:text-red-600 transition-colors shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${product.image || 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=400'})` }}
                  />
                </div>
                
                <div className="p-5 flex flex-col flex-1">
                  <span className="text-xs text-primary font-medium mb-2 block">{product.category || 'متنوع'}</span>
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-bold text-lg mb-2 hover:text-primary transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>
                  
                  <div className="mt-auto flex items-center justify-between pt-4">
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
                      onClick={() => addToCart({ id: product.id, name: product.name, price: product.price, image: product.image })}
                      className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors group/btn"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
