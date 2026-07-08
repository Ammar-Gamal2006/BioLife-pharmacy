use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ShoppingCart, Heart, Share2, CheckCircle2, ChevronRight, Info, Star, RotateCcw, ShieldCheck, Loader2 } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"
import Link from "next/link"

interface Product {
  id: string
  name: string
  category_id: string
  category?: { id: string, name: string, slug: string }
  price: number
  old_price: number | null
  stock: number
  images: string[]
  is_new: boolean
  featured: boolean
  description?: string
  ingredients?: string
  usage_instructions?: string
  benefits?: string[]
}

export default function ProductDetailsPage() {
  const params = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const router = useRouter()

  useEffect(() => {
    async function fetchProduct() {
      try {
        const id = Array.isArray(params.id) ? params.id[0] : params.id
        const res = await fetch(`/api/products/${id}`)
        const json = await res.json()
        if (json.success) {
          setProduct(json.data)
        } else {
          setError(json.error || "لم يتم العثور على المنتج")
        }
      } catch (err) {
        setError("حدث خطأ غير متوقع")
      } finally {
        setLoading(false)
      }
    }
    if (params.id) fetchProduct()
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary/30 pt-10 pb-20 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-secondary/30 pt-20 pb-20 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">{error || "لم يتم العثور على المنتج"}</h2>
        <button onClick={() => router.push('/shop')} className="text-primary hover:underline font-bold">
          العودة للمتجر
        </button>
      </div>
    )
  }

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || ''
    }, quantity)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.description || "",
        url: window.location.href,
      })
    }
  }

  return (
    <div className="min-h-screen bg-secondary/30 pt-10 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          <Link href="/shop" className="hover:text-primary transition-colors">المتجر</Link>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          {product.category && (
            <>
              <Link href={`/shop?category=${product.category.id}`} className="hover:text-primary transition-colors">
                {product.category.name}
              </Link>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </>
          )}
          <span className="text-foreground font-bold line-clamp-1">{product.name}</span>
        </div>

        <div className="bg-background rounded-3xl p-6 md:p-10 shadow-sm border border-border">
          <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
            
            {/* Images */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
                {product.is_new && (
                  <div className="absolute top-4 right-4 z-10 bg-primary text-primary-foreground text-sm font-bold px-4 py-1.5 rounded-full shadow-sm">
                    جديد
                  </div>
                )}
                {product.old_price && (
                  <div className="absolute top-4 left-4 z-10 bg-destructive text-destructive-foreground text-sm font-bold px-4 py-1.5 rounded-full shadow-sm">
                    تخفيض
                  </div>
                )}
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 hover:scale-105"
                  style={{ backgroundImage: `url(${product.images?.[activeImage] || 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=800'})` }}
                />
              </div>
              
              {product.images && product.images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-border'}`}
                    >
                      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${img})` }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <div className="flex items-center gap-4 text-sm mb-4">
                {product.stock > 0 ? (
                  <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-md font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    متوفر في المخزون
                  </span>
                ) : (
                  <span className="text-destructive font-bold flex items-center gap-1 bg-destructive/10 px-2 py-1 rounded-md">
                    نفذت الكمية
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-foreground mb-4">{product.name}</h1>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-4xl font-black text-primary">{product.price}</span>
                <span className="text-lg font-bold text-muted-foreground">ج.م</span>
                {product.old_price && (
                  <span className="text-lg text-muted-foreground line-through mr-4">
                    {product.old_price} ج.م
                  </span>
                )}
              </div>

              <div className="flex gap-4 mb-6">
                <div className="flex items-center border rounded-xl p-1 bg-background shadow-sm">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 flex items-center justify-center text-xl hover:bg-accent rounded-lg transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.max(1, Math.min(product.stock, quantity + 1)))}
                    className="w-12 h-12 flex items-center justify-center text-xl hover:bg-accent rounded-lg transition-colors font-bold"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 bg-primary text-primary-foreground font-bold text-lg rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm"
                >
                  <ShoppingCart className="w-6 h-6" />
                  {product.stock === 0 ? "نفذت الكمية" : "أضف للسلة"}
                </button>
                <button
                  onClick={(e) => { 
                    e.preventDefault(); 
                    toggleWishlist({ 
                      id: product.id, 
                      name: product.name, 
                      price: product.price, 
                      image: product.images?.[0] || '', 
                      old_price: product.old_price, 
                      category: product.category?.name 
                    }); 
                  }}
                  className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors shadow-sm border ${isInWishlist(product.id) ? 'bg-red-50 border-red-200 text-red-500' : 'bg-background border-input text-muted-foreground hover:bg-accent hover:text-red-500'}`}
                  title="المفضلة"
                >
                  <Heart className={`w-6 h-6 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Share */}
              <div className="flex items-center gap-4 pb-8 border-b">
                <button 
                  onClick={handleShare}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-medium"
                >
                  <Share2 className="w-5 h-5" />
                  مشاركة
                </button>
              </div>

              {/* Product Details Sections */}
              <div className="mt-8 space-y-8">
                {/* Description */}
                {product.description && (
                  <section>
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                      <Info className="w-5 h-5 text-primary" />
                      الوصف
                    </h2>
                    <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {product.description}
                    </div>
                  </section>
                )}

                {/* Benefits */}
                {product.benefits && product.benefits.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                      <Star className="w-5 h-5 text-primary" />
                      الفوائد
                    </h2>
                    <ul className="grid sm:grid-cols-2 gap-3">
                      {product.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-start gap-2 text-muted-foreground">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Usage Instructions */}
                {product.usage_instructions && (
                  <section>
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                      <RotateCcw className="w-5 h-5 text-primary" />
                      طريقة الاستخدام
                    </h2>
                    <div className="bg-accent/50 p-4 rounded-xl text-muted-foreground whitespace-pre-wrap">
                      {product.usage_instructions}
                    </div>
                  </section>
                )}

                {/* Ingredients */}
                {product.ingredients && (
                  <section>
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                      <ShieldCheck className="w-5 h-5 text-primary" />
                      المكونات
                    </h2>
                    <div className="bg-accent/50 p-4 rounded-xl text-muted-foreground whitespace-pre-wrap">
                      {product.ingredients}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
