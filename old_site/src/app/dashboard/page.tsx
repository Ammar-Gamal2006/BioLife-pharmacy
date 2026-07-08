use client"

import { motion } from "framer-motion"
import { User as UserIcon, Package, Heart, Settings, LogOut, Edit2, Loader2, ShieldAlert } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CustomerDashboardPage() {
  const [activeTab, setActiveTab] = useState("profile")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const menuItems = [
    { id: "profile", label: "الملف الشخصي", icon: UserIcon },
    { id: "orders", label: "طلباتي", icon: Package },
    { id: "settings", label: "إعدادات الحساب", icon: Settings },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary/30 pt-20 pb-20 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 min-h-[80vh]">
      <h1 className="text-3xl font-bold mb-8">لوحة تحكم العميل</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-card border rounded-2xl p-6 sticky top-24">
            <div className="flex items-center gap-4 mb-8 pb-6 border-b">
              <div className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold shrink-0">
                A
              </div>
              <div>
                <h3 className="font-bold text-foreground">العميل</h3>
                <p className="text-sm text-muted-foreground">customer@example.com</p>
              </div>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-bold ${
                      activeTab === item.id 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </button>
                )
              })}
              
              <div className="pt-4 mt-4 border-t">
                <button 
                  onClick={() => router.push('/')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-bold text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-5 h-5" />
                  تسجيل الخروج
                </button>
              </div>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border rounded-2xl p-6 md:p-8"
          >
            {activeTab === "profile" && (
              <div>
                <div className="flex items-center justify-between mb-6 border-b pb-4">
                  <h2 className="text-xl font-bold">المعلومات الشخصية</h2>
                  <button className="text-primary hover:text-primary/80 font-bold flex items-center gap-2">
                    <Edit2 className="w-4 h-4" />
                    تعديل
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">الاسم بالكامل</p>
                    <p className="font-bold text-lg">العميل</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                    <p className="font-bold text-lg">customer@example.com</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                    <p className="font-bold text-lg text-muted-foreground/70">غير محدد</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">العنوان</p>
                    <p className="font-bold text-lg text-muted-foreground/70">غير محدد</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div>
                <div className="flex items-center justify-between mb-6 border-b pb-4">
                  <h2 className="text-xl font-bold">سجل الطلبات</h2>
                </div>
                <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl">
                  لا توجد طلبات سابقة.
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h2 className="text-xl font-bold mb-6 border-b pb-4">إعدادات الحساب</h2>
                <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl">
                  إعدادات الحساب وتغيير كلمة المرور ستكون متاحة قريباً.
                </div>
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </div>
  )
}
