"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Star, ShoppingCart, ShieldCheck, Truck, RotateCcw, Share2, Info, CheckCircle2, Loader2 } from "lucide-react"
import { useState, use, useEffect } from "react"
import { useCart } from "@/context/cart-context"
import Link from "next/link"
import { useRouter } from "next/navigation"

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
  description: string
  benefits: string[]
  ingredients: string
  usage_instructions: string
  average_rating?: number
  review_count?: number
}

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const { addToCart } = useCart()
  const router = useRouter()

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${unwrappedParams.id}`)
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
    fetchProduct()
  }, [unwrappedParams.id])

  const handleAddToCart = () => {
    if (product) {
      addToCart({ 
        id: product.id, 
        name: product.name, 
        price: product.price, 
        image: product.images?.[0] || '' 
      }, quantity)
      router.push('/cart')
    }
  }

  const handleShare = async () => {
    if (product) {
      if (navigator.share) {
        try {
          await navigator.share({
            title: product.name,
            text: product.description,
            url: window.location.href,
          })
        } catch (err) {
          console.log('Error sharing:', err)
        }
      } else {
        navigator.clipboard.writeText(window.location.href)
        alert('تم نسخ الرابط بنجاح!')
      }
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center items-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">{error || "المنتج غير موجود"}</h2>
        <Link href="/shop" className="text-primary hover:underline">العودة للمتجر</Link>
      </div>
    )
  }

  const hasImages = product.images && product.images.length > 0
  const displayImages = hasImages ? product.images : ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=600&auto=format&fit=crop"]

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      
      {/* Breadcrumb */}
      <nav className="flex text-sm text-muted-foreground mb-8">
        <ol className="flex items-center space-x-2 space-x-reverse">
          <li><Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link></li>
          <li><span className="mx-2">/</span></li>
          <li><Link href="/shop" className="hover:text-primary transition-colors">المتجر</Link></li>
          <li><span className="mx-2">/</span></li>
          <li><Link href={`/shop?category=${product.category?.slug}`} className="hover:text-primary transition-colors">{product.category?.name}</Link></li>
          <li><span className="mx-2">/</span></li>
          <li className="text-foreground font-medium truncate w-32 md:w-auto">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-16">
        
        {/* Product Gallery */}
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-3xl overflow-hidden border bg-muted relative"
          >
            {product.old_price && (
              <div className="absolute top-4 right-4 z-10 bg-destructive text-destructive-foreground text-sm font-bold px-4 py-1.5 rounded-full">
                تخفيض
              </div>
            )}
            <div 
              className="absolute inset-0 bg-cover bg-center transition-all duration-500"
              style={{ backgroundImage: `url(${displayImages[activeImage]})` }}
            />
          </motion.div>
          
          {displayImages.length > 1 && (
            <div className="grid grid-cols-3 gap-4">
              {displayImages.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-border'}`}
                >
                  <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${img})` }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-primary font-bold text-sm mb-2 block">{product.category?.name}</span>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6 pb-6 border-b">
              {product.stock > 0 ? (
                <div className="text-sm text-green-600 dark:text-green-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  متوفر في المخزون
                </div>
              ) : (
                <div className="text-sm text-destructive font-bold flex items-center gap-1">
                  نفذت الكمية
                </div>
              )}
            </div>
            
            <div className="flex items-end gap-4 mb-8">
              <div className="text-4xl font-black text-foreground">
                {product.price} <span className="text-2xl text-muted-foreground font-medium">ج.م</span>
              </div>
              {product.old_price && (
                <div className="text-xl text-muted-foreground line-through mb-1">
                  {product.old_price} ج.م
                </div>
              )}
            </div>
            
            <div className="mb-6">
              <h3 className="font-bold text-lg mb-3 text-foreground">الوصف:</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {product.description || "لا يوجد وصف متاح لهذا المنتج."}
              </p>
            </div>

            {/* Benefits */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-3 text-foreground">الفوائد:</h3>
                <ul className="space-y-2">
                  {product.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Usage Instructions */}
            {product.usage_instructions && (
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-3 text-foreground">طريقة الاستخدام:</h3>
                <p className="text-muted-foreground leading-relaxed">{product.usage_instructions}</p>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && (
              <div className="mb-8">
                <h3 className="font-bold text-lg mb-3 text-foreground">المكونات:</h3>
                <p className="text-muted-foreground leading-relaxed">{product.ingredients}</p>
              </div>
            )}

            <div className="flex items-center gap-4 mb-8">
              <button 
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 h-12 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 shadow-md shadow-primary/20 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <ShoppingCart className="w-5 h-5" />
                {product.stock > 0 ? "إضافة للسلة" : "غير متوفر حالياً"}
              </button>
              
              <button 
                onClick={handleShare}
                className="w-12 h-12 rounded-xl border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-y">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">منتج أصلي ومضمون</h4>
                  <p className="text-xs text-muted-foreground">جودة معتمدة 100%</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">توصيل سريع وآمن</h4>
                  <p className="text-xs text-muted-foreground">لجميع المحافظات</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">استرجاع سهل</h4>
                  <p className="text-xs text-muted-foreground">خلال 14 يوم من الاستلام</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">دعم فني</h4>
                  <p className="text-xs text-muted-foreground">متواجدون لخدمتك دائماً</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
