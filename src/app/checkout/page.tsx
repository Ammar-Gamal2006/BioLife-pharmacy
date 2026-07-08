"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { CheckCircle2, Truck, Banknote, ShieldCheck, Smartphone, ShoppingCart } from "lucide-react"
import { useState, useEffect } from "react"
import { useCart } from "@/context/cart-context"

const EGYPT_GOVERNORATES = [
  "القاهرة", "الإسكندرية", "الجيزة", "القليوبية", "الإسماعيلية", 
  "السويس", "بورسعيد", "الشرقية", "الدقهلية", "الغربية", 
  "المنوفية", "كفر الشيخ", "البحيرة", "دمياط", "مطروح", 
  "شمال سيناء", "جنوب سيناء", "الفيوم", "بني سويف", "المنيا", 
  "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", 
  "البحر الأحمر", "الوادي الجديد"
]

export default function CheckoutPage() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [selectedGov, setSelectedGov] = useState("")
  const [shippingRates, setShippingRates] = useState<Record<string, number>>({})
  const { cartItems, clearCart } = useCart()
  const [mounted, setMounted] = useState(false)

  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
  
  const shippingFee = selectedGov === "" ? 0 : 
                      shippingRates[selectedGov] !== undefined ? shippingRates[selectedGov] : 
                      (shippingRates["default"] || 80);

  useEffect(() => {
    setMounted(true)
    fetch('/api/admin/shipping').then(r => r.json()).then(j => {
      if(j.success) setShippingRates(j.data)
    }).catch(e => console.error("Failed to fetch shipping rates"))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const formData = new FormData(e.target as HTMLFormElement)
    const orderData = {
      items: cartItems.map(item => ({ product_id: item.id, quantity: item.quantity })),
      payment_method: paymentMethod,
      shipping_full_name: formData.get('fullName'),
      shipping_phone: formData.get('phone'),
      shipping_governorate: formData.get('governorate'),
      shipping_city: formData.get('city'),
      shipping_address: formData.get('address'),
      notes: formData.get('notes') || undefined,
      vodafone_sender_phone: paymentMethod === 'vodafone' ? formData.get('vodafonePhone') : undefined
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      const data = await res.json()
      if (data.success) {
        clearCart()
        setIsSubmitted(true)
      } else {
        alert(data.error || 'حدث خطأ أثناء إنشاء الطلب')
      }
    } catch (err) {
      alert('حدث خطأ في الاتصال بالخادم')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 min-h-[70vh] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="w-24 h-24 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold mb-4"
        >
          تم إرسال طلبك بنجاح!
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-muted-foreground text-lg mb-8 max-w-md"
        >
          تم استلام طلبك بنجاح وسيتم التواصل معك قريباً لتأكيد الطلب وتحديد موعد الاستلام.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Link 
            href="/shop" 
            className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center hover:bg-primary/90 transition-colors"
          >
            العودة للمتجر
          </Link>
        </motion.div>
      </div>
    )
  }

  if (!mounted) return null

  if (cartItems.length === 0 && !isSubmitted) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 min-h-[70vh] flex flex-col items-center justify-center text-center">
        <ShoppingCart className="w-24 h-24 text-muted mb-6" />
        <h1 className="text-3xl font-bold mb-4">سلة المشتريات فارغة</h1>
        <p className="text-muted-foreground text-lg mb-8 max-w-md">
          لم تقم بإضافة أي منتجات إلى سلة المشتريات بعد، تصفح منتجاتنا وأضف ما يعجبك!
        </p>
        <Link 
          href="/shop" 
          className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center hover:bg-primary/90 transition-colors"
        >
          تسوق الآن
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 min-h-[70vh]">
      <h1 className="text-3xl font-bold mb-8">إتمام الطلب</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
            
            <h2 className="text-xl font-bold mb-6 border-b pb-4">معلومات الشحن</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">الاسم <span className="text-destructive">*</span></label>
                <input required name="fullName" type="text" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="أدخل اسمك ثلاثي" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">رقم الهاتف <span className="text-destructive">*</span></label>
                <input required name="phone" type="tel" dir="ltr" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-right" placeholder="01X XXXX XXXX" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">المحافظة <span className="text-destructive">*</span></label>
                <select 
                  required 
                  name="governorate" 
                  value={selectedGov}
                  onChange={e => setSelectedGov(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="" disabled>اختر المحافظة</option>
                  {EGYPT_GOVERNORATES.map(gov => (
                    <option key={gov} value={gov}>{gov}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">المدينة / المركز <span className="text-destructive">*</span></label>
                <input required name="city" type="text" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="أدخل مدينتك" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-foreground">العنوان بالتفصيل <span className="text-destructive">*</span></label>
                <textarea required name="address" rows={3} className="w-full p-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none" placeholder="الشارع، رقم العمارة، رقم الشقة، علامة مميزة..."></textarea>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-foreground">ملاحظات إضافية (اختياري)</label>
                <textarea name="notes" rows={2} className="w-full p-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none" placeholder="أي ملاحظات إضافية تخص الطلب أو التوصيل..."></textarea>
              </div>
            </div>

            <h2 className="text-xl font-bold mb-6 border-b pb-4">طريقة الدفع</h2>
            
            <div className="space-y-4 mb-8">
              {/* Cash on Delivery */}
              <label className={`block border-2 rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-secondary/50'}`}>
                <div className="flex items-center gap-4">
                  <div className={`flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0 ${paymentMethod === 'cod' ? 'border-primary' : 'border-muted-foreground'}`}>
                    {paymentMethod === 'cod' && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                  </div>
                  <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center shrink-0 border">
                    <Banknote className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold ${paymentMethod === 'cod' ? 'text-primary' : ''}`}>الدفع عند الاستلام</h3>
                    <p className="text-sm text-muted-foreground mt-1">لن تدفع أي مبلغ حتى تستلم منتجك وتعاينه بنفسك.</p>
                  </div>
                  <input type="radio" name="payment" value="cod" className="sr-only" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                </div>
              </label>

            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl flex items-center justify-center hover:bg-primary/90 shadow-md shadow-primary/20 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isSubmitting ? "جاري الإرسال..." : "إرسال الطلب"}
            </button>
            <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4" /> بالضغط على إرسال الطلب فأنت توافق على سياسة الاسترجاع الخاصة بنا
            </p>

          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-card border rounded-2xl p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-6">ملخص الطلب</h2>
            
            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-lg bg-muted shrink-0 overflow-hidden">
                    <img src={item.image || "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=100&auto=format&fit=crop"} className="w-full h-full object-cover" alt={item.name} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold line-clamp-2">{item.name}</h4>
                    <div className="text-xs text-muted-foreground mt-1">الكمية: {item.quantity}</div>
                    <div className="font-bold text-sm mt-1">{item.price} ج.م</div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t pt-4 space-y-4">
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>المجموع الفرعي</span>
                <span className="font-medium text-foreground">{cartTotal} ج.م</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm items-center">
                <span>رسوم الشحن</span>
                <span className="font-medium text-foreground">
                  {selectedGov ? `${shippingFee} ج.م` : <span className="text-xs bg-muted px-2 py-1 rounded">اختر المحافظة</span>}
                </span>
              </div>
              <div className="border-t pt-4 flex justify-between items-end">
                <span className="font-bold">الإجمالي</span>
                <span className="font-black text-2xl text-primary">{cartTotal + shippingFee} ج.م</span>
              </div>
            </div>

            <div className="mt-8 bg-muted rounded-xl p-4 flex items-start gap-3">
              <Truck className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">متى سيصل طلبي؟</h4>
                <p className="text-xs text-muted-foreground mt-1">يستغرق التوصيل عادةً من يومين إلى 4 أيام عمل حسب المحافظة.</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}
