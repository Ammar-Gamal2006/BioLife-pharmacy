"use client"

import { motion } from "framer-motion"
import { User as UserIcon, Package, Heart, Settings, LogOut, Edit2, Loader2, ShieldAlert } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { signOut } from "@/lib/auth/actions"

export default function CustomerDashboardPage() {
  const [activeTab, setActiveTab] = useState("profile")
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [newName, setNewName] = useState("")
  const [updatingProfile, setUpdatingProfile] = useState(false)
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
        return
      }

      setUser(session.user)

      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
      
      setProfile(profileData)
      if (profileData?.full_name) {
        setNewName(profileData.full_name)
      }

      // Fetch orders
      const res = await fetch('/api/orders')
      const json = await res.json()
      if (json.success) {
        setOrders(json.data)
      }

      setLoading(false)
    }

    fetchData()
  }, [router])

  const handleLogout = async () => {
    await signOut()
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingProfile(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ full_name: newName }).eq('id', user.id)
    if (!error) {
      setProfile({ ...profile, full_name: newName })
      alert('تم تحديث بيانات الحساب بنجاح!')
    } else {
      alert('حدث خطأ أثناء التحديث')
    }
    setUpdatingProfile(false)
  }

  const menuItems = [
    { id: "profile", label: "الملف الشخصي", icon: UserIcon },
    { id: "orders", label: "طلباتي", icon: Package },
    { id: "settings", label: "إعدادات الحساب", icon: Settings },
  ]

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">مكتمل</span>
      case 'processing': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">قيد التجهيز</span>
      case 'shipped': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">تم الشحن</span>
      case 'cancelled': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">ملغي</span>
      default: return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">قيد الانتظار</span>
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center items-center min-h-[80vh]">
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
                {profile?.full_name?.charAt(0) || user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-foreground truncate">{profile?.full_name || 'مستخدم جديد'}</h3>
                <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-right ${
                    activeTab === item.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </button>
              ))}
              
              {profile?.role === 'admin' && (
                <>
                  <div className="h-px bg-border my-4"></div>
                  <Link href="/admin" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-bold text-right text-amber-600 hover:bg-amber-100 bg-amber-50">
                    <ShieldAlert className="w-5 h-5" />
                    لوحة تحكم الإدارة
                  </Link>
                </>
              )}

              <div className="h-px bg-border my-4"></div>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-right text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-5 h-5" />
                تسجيل الخروج
              </button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-card border rounded-2xl p-6 md:p-8 min-h-[500px]"
          >
            {activeTab === "profile" && (
              <div>
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                  <h2 className="text-xl font-bold">الملف الشخصي</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-sm text-muted-foreground mb-1">الاسم</h4>
                    <p className="font-medium text-lg">{profile?.full_name || 'غير محدد'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm text-muted-foreground mb-1">البريد الإلكتروني</h4>
                    <p className="font-medium text-lg">{user?.email}</p>
                  </div>
                  <div>
                    <h4 className="text-sm text-muted-foreground mb-1">تاريخ التسجيل</h4>
                    <p className="font-medium text-lg">
                      {new Date(user?.created_at).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div>
                <h2 className="text-xl font-bold mb-6 border-b pb-4">سجل الطلبات</h2>
                
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl">
                      لا يوجد لديك طلبات سابقة.
                    </div>
                  ) : (
                    orders.map(order => (
                      <div key={order.id} className="border rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row justify-between gap-4 hover:shadow-md transition-shadow">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-bold">طلب #{order.order_number}</span>
                            {getStatusBadge(order.status)}
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">
                            تاريخ الطلب: {new Date(order.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                          <p className="text-sm text-muted-foreground">طريقة الدفع: الدفع عند الاستلام</p>
                        </div>
                        <div className="flex flex-col sm:items-end justify-between">
                          <div className="font-black text-xl text-primary mb-4 sm:mb-0">{order.total} ج.م</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h2 className="text-xl font-bold mb-6 border-b pb-4">إعدادات الحساب</h2>
                <form onSubmit={handleUpdateProfile} className="max-w-md space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">الاسم</label>
                    <input 
                      type="text" 
                      required
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary" 
                      placeholder="أدخل اسمك" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground text-muted-foreground">البريد الإلكتروني (لا يمكن تغييره)</label>
                    <input 
                      type="email" 
                      disabled
                      value={user?.email || ''}
                      className="w-full h-12 px-4 rounded-xl border bg-muted text-muted-foreground cursor-not-allowed" 
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={updatingProfile}
                    className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {updatingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : "حفظ التغييرات"}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </div>
  )
}
