"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, MapPin } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { useState } from "react"

const shippingRates: Record<string, number> = {
  "أسيوط": 30,
  "المنيا": 40,
  "سوهاج": 40,
  "قنا": 50,
  "القاهرة": 80,
  "الجيزة": 80,
  "الإسكندرية": 100,
  "القليوبية": 80,
  "الغربية": 80,
  "المنوفية": 80,
  "الدقهلية": 80,
  "الشرقية": 80,
  "البحيرة": 80,
  "كفر الشيخ": 80,
  "دمياط": 80,
  "بورسعيد": 80,
  "الإسماعيلية": 80,
  "السويس": 80,
  "الفيوم": 60,
  "بني سويف": 50,
  "الأقصر": 60,
  "أسوان": 70,
  "البحر الأحمر": 100,
  "الوادي الجديد": 100,
  "مطروح": 100,
  "شمال سيناء": 100,
  "جنوب سيناء": 100,
}

const governorates = Object.keys(shippingRates)

export default function CartPage() {
  const { cartItems: items, updateQuantity, removeFromCart: removeItem, clearCart } = useCart()
  const [selectedGov, setSelectedGov] = useState("")

  const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0)
  const shippingCost = selectedGov ? shippingRates[selectedGov] : 0
  const total = subtotal + shippingCost

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 min-h-[70vh]">
      <h1 className="text-3xl font-bold mb-8">عربة التسوق</h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-card rounded-2xl border border-dashed">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">عربة التسوق فارغة</h2>
          <p className="text-muted-foreground mb-8">يبدو أنك لم تضف أي منتجات إلى عربة التسوق بعد.</p>
          <Link 
            href="/shop" 
            className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center hover:bg-primary/90 transition-colors"
          >
            تصفح المنتجات
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col sm:flex-row gap-4 p-4 bg-card rounded-2xl border shadow-sm items-center"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted shrink-0">
                  <div 
                    className="w-full h-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${item.image})` }}
                  />
                </div>
                
                <div className="flex-1 flex flex-col justify-between h-full py-1 text-center sm:text-right">
                  <div>
                    <span className="text-xs text-primary font-medium">{item.category}</span>
                    <Link href={`/product/${item.id}`} className="hover:text-primary transition-colors block font-bold text-lg line-clamp-1">
                      {item.name}
                    </Link>
                  </div>
                  <div className="font-black mt-2">
                    {item.price} ج.م
                  </div>
                </div>

                <div className="flex items-center gap-6 mt-4 sm:mt-0">
                  <div className="flex items-center bg-secondary rounded-lg border">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="w-8 h-8 flex items-center justify-center font-bold text-sm border-x bg-background">
                      {item.quantity}
                    </div>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="font-black w-20 text-center">
                    {item.price * item.quantity} ج.م
                  </div>

                  <button 
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
            
            <div className="flex justify-between items-center pt-4">
              <Link href="/shop" className="text-primary font-medium hover:underline flex items-center gap-2 text-sm">
                <ArrowRight className="w-4 h-4" />
                متابعة التسوق
              </Link>
              <button 
                onClick={clearCart}
                className="text-muted-foreground hover:text-destructive text-sm font-medium"
              >
                إفراغ السلة
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border rounded-2xl p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-6">ملخص الطلب</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>المجموع الفرعي ({items.length} منتجات)</span>
                  <span className="font-medium text-foreground">{subtotal} ج.م</span>
                </div>

                {/* Governorate Selector */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    اختر المحافظة لحساب الشحن
                  </label>
                  <select
                    value={selectedGov}
                    onChange={(e) => setSelectedGov(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all text-sm"
                  >
                    <option value="">-- اختر المحافظة --</option>
                    {governorates.map(gov => (
                      <option key={gov} value={gov}>{gov}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-between text-muted-foreground items-center">
                  <span>رسوم الشحن</span>
                  {selectedGov ? (
                    <span className="font-bold text-foreground">{shippingCost} ج.م</span>
                  ) : (
                    <span className="font-medium text-foreground text-xs bg-muted px-2 py-1 rounded">اختر المحافظة أولاً</span>
                  )}
                </div>

                <div className="border-t pt-4 flex justify-between items-end">
                  <span className="font-bold text-lg">الإجمالي</span>
                  <span className="font-black text-2xl text-primary">{total} ج.م</span>
                </div>
              </div>

              <Link 
                href="/checkout"
                className="w-full h-14 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 shadow-md shadow-primary/20 transition-all hover:-translate-y-1 mb-4"
              >
                إتمام الطلب
              </Link>
              
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span>تسوق آمن ومضمون 100%</span>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
