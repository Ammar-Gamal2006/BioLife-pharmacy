"use client"

import { motion } from "framer-motion"
import { 
  LayoutDashboard, Package, FolderTree, ShoppingCart, 
  Users, Star, TrendingUp, DollarSign, Clock, CheckCircle2,
  Plus, Edit2, Trash2, Loader2, Image as ImageIcon, Truck, Save
} from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"

interface AnalyticsData {
  totalOrders: number
  completedOrders: number
  pendingOrders: number
  totalRevenue: number
  customersCount: number
  productsCount: number
  lowStockProducts: any[]
  bestSellingProducts: any[]
  salesByCategory: any[]
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [shippingRates, setShippingRates] = useState<Record<string, number | undefined>>({})
  const [savingShipping, setSavingShipping] = useState(false)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  
  // New/Edit Product Form State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newProduct, setNewProduct] = useState({
    name: "", category_id: "", price: "", old_price: "", stock: "", description: "", ingredients: "", usage_instructions: "", benefits: "", featured: false
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const menuItems = [
    { id: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { id: "products", label: "المنتجات", icon: Package },
    { id: "orders", label: "الطلبات", icon: ShoppingCart },
    { id: "customers", label: "العملاء", icon: Users },
    { id: "shipping", label: "إعدادات الشحن", icon: Truck },
  ]

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [resAnalytics, resProducts, resCategories, resOrders, resShipping] = await Promise.all([
        fetch('/api/admin/analytics'),
        fetch('/api/products?perPage=50'),
        fetch('/api/categories'),
        fetch('/api/orders?perPage=50'),
        fetch('/api/admin/shipping')
      ])
      
      const [jsonAnalytics, jsonProducts, jsonCategories, jsonOrders, jsonShipping] = await Promise.all([
        resAnalytics.json(), resProducts.json(), resCategories.json(), resOrders.json(), resShipping.json()
      ])

      if (jsonAnalytics.success) setAnalytics(jsonAnalytics.data)
      if (jsonProducts.success) setProducts(jsonProducts.data)
      if (jsonCategories.success) setCategories(jsonCategories.data)
      if (jsonOrders.success) setOrders(jsonOrders.data)
      if (jsonShipping?.success) setShippingRates(jsonShipping.data || {})

    } catch (err) {
      console.error("Failed to fetch admin data", err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      let imageUrl = null

      // 1. Upload image if selected
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        formData.append('folder', 'products')
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        })
        const uploadJson = await uploadRes.json()
        if (uploadJson.success) {
          imageUrl = uploadJson.url
        } else {
          alert(uploadJson.error || "فشل رفع الصورة")
          setIsSubmitting(false)
          return
        }
      }

      // 2. Create product
      const productData = {
        name: newProduct.name,
        category_id: newProduct.category_id,
        price: Number(newProduct.price),
        old_price: newProduct.old_price ? Number(newProduct.old_price) : undefined,
        stock: Number(newProduct.stock),
        description: newProduct.description,
        ingredients: newProduct.ingredients,
        usage_instructions: newProduct.usage_instructions,
        benefits: newProduct.benefits ? newProduct.benefits.split('-').map(b => b.trim()).filter(b => b) : [],
        featured: newProduct.featured,
        // Only include images array if a new image was uploaded
        ...(imageUrl ? { images: [imageUrl] } : {})
      }

      const url = editingProductId ? `/api/products/${editingProductId}` : '/api/products'
      const method = editingProductId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      })

      const json = await res.json()
      if (json.success) {
        alert(editingProductId ? "تم تعديل المنتج بنجاح!" : "تم إضافة المنتج بنجاح!")
        setShowAddProduct(false)
        setEditingProductId(null)
        setNewProduct({ name: "", category_id: "", price: "", old_price: "", stock: "", description: "", ingredients: "", usage_instructions: "", benefits: "", featured: false })
        setSelectedFile(null)
        fetchData() // Refresh data
      } else {
        alert(json.error || "فشل إضافة المنتج")
      }
    } catch (err) {
      alert("حدث خطأ غير متوقع")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditProduct = (product: any) => {
    setEditingProductId(product.id)
    setNewProduct({
      name: product.name,
      category_id: product.category_id || "",
      price: product.price.toString(),
      old_price: product.old_price ? product.old_price.toString() : "",
      stock: product.stock.toString(),
      description: product.description || "",
      ingredients: product.ingredients || "",
      usage_instructions: product.usage_instructions || "",
      benefits: product.benefits ? product.benefits.join(" - ") : "",
      featured: product.featured || false
    })
    setShowAddProduct(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return
    
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        alert("تم الحذف بنجاح")
        fetchData()
      } else {
        alert(json.error || "فشل الحذف")
      }
    } catch (err) {
      alert("حدث خطأ غير متوقع")
    }
  }

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    // Optimistic UI Update: تحديث واجهة المستخدم فوراً بدون انتظار
    const previousOrders = [...orders]
    setOrders(orders.map(order => 
      order.id === id ? { ...order, status: newStatus } : order
    ))

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      const json = await res.json()
      
      if (!json.success) {
        // التراجع عن التحديث في حالة الفشل
        setOrders(previousOrders)
        alert(json.error || "فشل تحديث الحالة")
      } else {
        // تحديث الإحصائيات في الخلفية بدون تعطيل الواجهة
        fetch('/api/admin/analytics').then(r => r.json()).then(j => {
          if(j.success) setAnalytics(j.data)
        })
      }
    } catch (err) {
      setOrders(previousOrders)
      alert("حدث خطأ غير متوقع")
    }
  }

  const handleSaveShippingRates = async () => {
    setSavingShipping(true)
    try {
      const res = await fetch('/api/admin/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shippingRates)
      })
      const json = await res.json()
      if (json.success) {
        alert("تم حفظ إعدادات الشحن بنجاح!")
      } else {
        alert(json.error || "فشل حفظ إعدادات الشحن")
      }
    } catch (error) {
      alert("حدث خطأ غير متوقع")
    } finally {
      setSavingShipping(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">مكتمل</span>
      case 'processing': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">قيد التجهيز</span>
      case 'shipped': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">تم الشحن</span>
      case 'cancelled': return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">ملغي</span>
      default: return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">قيد الانتظار</span>
    }
  }

  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-secondary/20 py-8 flex justify-center items-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    )
  }

  const uniqueCustomersCount = new Set(orders.map(o => o.shipping_phone || o.user_id)).size

  const stats = [
    { label: "إجمالي الإيرادات", value: `${analytics?.totalRevenue || 0} ج.م`, icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "إجمالي الطلبات", value: analytics?.totalOrders || 0, icon: ShoppingCart, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "الطلبات المكتملة", value: analytics?.completedOrders || 0, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "الطلبات المعلقة", value: analytics?.pendingOrders || 0, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "إجمالي المنتجات", value: analytics?.productsCount || 0, icon: Package, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "إجمالي العملاء", value: uniqueCustomersCount, icon: Users, color: "text-pink-500", bg: "bg-pink-500/10" },
  ]

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">لوحة تحكم الإدارة</h1>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium text-primary hover:underline">العودة للمتجر</Link>
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
              م
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Admin Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border rounded-2xl p-4 sticky top-24">
              <nav className="space-y-1">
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
              </nav>
            </div>
          </div>

          {/* Admin Main Content */}
          <div className="lg:col-span-4">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="min-h-[600px]"
            >
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stats.map((stat, i) => (
                      <div key={i} className="bg-card border rounded-2xl p-6 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color} shrink-0`}>
                          <stat.icon className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">{stat.label}</p>
                          <h3 className="text-2xl font-black">{stat.value}</h3>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Orders Overview */}
                  <div className="bg-card border rounded-2xl p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold">أحدث الطلبات</h2>
                      <button onClick={() => setActiveTab('orders')} className="text-sm font-medium text-primary hover:underline">عرض الكل</button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-sm">
                        <thead className="text-muted-foreground border-b">
                          <tr>
                            <th className="pb-3 font-medium">رقم الطلب</th>
                            <th className="pb-3 font-medium">العميل</th>
                            <th className="pb-3 font-medium">طريقة الدفع</th>
                            <th className="pb-3 font-medium">الإجمالي</th>
                            <th className="pb-3 font-medium">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {orders.slice(0, 5).map((order) => (
                            <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                              <td className="py-4 font-medium">#{order.order_number}</td>
                              <td className="py-4">{order.shipping_full_name}</td>
                              <td className="py-4 text-muted-foreground">عند الاستلام</td>
                              <td className="py-4 font-bold text-primary">{order.total} ج.م</td>
                              <td className="py-4">
                                {getStatusBadge(order.status)}
                              </td>
                            </tr>
                          ))}
                          {orders.length === 0 && (
                            <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">لا توجد طلبات حتى الآن</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "products" && (
                <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-full">
                  <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-2xl font-bold">إدارة المنتجات</h2>
                    <button 
                      onClick={() => {
                        setShowAddProduct(!showAddProduct)
                        if (showAddProduct) {
                          setEditingProductId(null)
                          setNewProduct({ name: "", category_id: "", price: "", old_price: "", stock: "", description: "", ingredients: "", usage_instructions: "", benefits: "", featured: false })
                        }
                      }}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center gap-2"
                    >
                      {showAddProduct ? <LayoutDashboard className="w-4 h-4"/> : <Plus className="w-4 h-4"/>}
                      {showAddProduct ? "إلغاء الإضافة/التعديل" : "إضافة منتج"}
                    </button>
                  </div>

                  {showAddProduct ? (
                    <form onSubmit={handleAddProduct} className="space-y-6 max-w-2xl mx-auto p-6 border rounded-xl bg-secondary/10">
                      <h3 className="text-xl font-bold mb-4">{editingProductId ? "تعديل المنتج" : "تفاصيل المنتج الجديد"}</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">اسم المنتج *</label>
                          <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full p-3 rounded-lg border bg-background" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">القسم *</label>
                          <select required value={newProduct.category_id} onChange={e => setNewProduct({...newProduct, category_id: e.target.value})} className="w-full p-3 rounded-lg border bg-background">
                            <option value="">اختر القسم</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">السعر (ج.م) *</label>
                          <input required type="number" step="0.01" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full p-3 rounded-lg border bg-background" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">السعر القديم (اختياري)</label>
                          <input type="number" step="0.01" value={newProduct.old_price} onChange={e => setNewProduct({...newProduct, old_price: e.target.value})} className="w-full p-3 rounded-lg border bg-background" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">المخزون المتوفر *</label>
                          <input required type="number" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} className="w-full p-3 rounded-lg border bg-background" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">صورة المنتج {editingProductId && "(اتركها فارغة للاحتفاظ بالصورة الحالية)"}</label>
                          <input type="file" accept="image/*" onChange={e => setSelectedFile(e.target.files?.[0] || null)} className="w-full p-2.5 rounded-lg border bg-background text-sm" />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">الوصف *</label>
                        <textarea required rows={4} value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full p-3 rounded-lg border bg-background"></textarea>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">طريقة الاستخدام *</label>
                        <textarea required rows={3} value={newProduct.usage_instructions} onChange={e => setNewProduct({...newProduct, usage_instructions: e.target.value})} className="w-full p-3 rounded-lg border bg-background" placeholder="كيفية استخدام هذا المنتج..."></textarea>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">المكونات (اختياري)</label>
                        <textarea rows={3} value={newProduct.ingredients} onChange={e => setNewProduct({...newProduct, ingredients: e.target.value})} className="w-full p-3 rounded-lg border bg-background" placeholder="مكونات المنتج..."></textarea>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">الفوائد * (افصل بينها بعلامة -)</label>
                        <textarea required rows={3} value={newProduct.benefits} onChange={e => setNewProduct({...newProduct, benefits: e.target.value})} className="w-full p-3 rounded-lg border bg-background" placeholder="- يعالج كذا...&#10;- مفيد لكذا..."></textarea>
                      </div>
                      
                      <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
                        <input 
                          type="checkbox" 
                          id="featuredProduct"
                          checked={newProduct.featured} 
                          onChange={e => setNewProduct({...newProduct, featured: e.target.checked})} 
                          className="w-5 h-5 rounded text-primary focus:ring-primary" 
                        />
                        <label htmlFor="featuredProduct" className="text-sm font-bold cursor-pointer">
                          عرض هذا المنتج في قسم "اكتشف الأفضل" (المنتجات المميزة) في الصفحة الرئيسية
                        </label>
                      </div>

                      <button disabled={isSubmitting} type="submit" className="w-full bg-primary text-primary-foreground p-3 rounded-lg font-bold flex justify-center items-center gap-2">
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                        {isSubmitting ? "جاري الحفظ..." : (editingProductId ? "حفظ التعديلات" : "حفظ المنتج")}
                      </button>
                    </form>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-sm">
                        <thead className="text-muted-foreground border-b">
                          <tr>
                            <th className="pb-3 font-medium">المنتج</th>
                            <th className="pb-3 font-medium">القسم</th>
                            <th className="pb-3 font-medium">السعر</th>
                            <th className="pb-3 font-medium">المخزون</th>
                            <th className="pb-3 font-medium">إجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {products.map((product) => (
                            <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                              <td className="py-3 flex items-center gap-3 font-medium">
                                <div className="w-10 h-10 rounded bg-muted bg-cover bg-center" style={{backgroundImage: `url(${product.images?.[0] || ''})`}} />
                                <span className="line-clamp-1 max-w-[200px]">{product.name}</span>
                              </td>
                              <td className="py-3">{product.category?.name}</td>
                              <td className="py-3 font-bold">{product.price} ج.م</td>
                              <td className="py-3">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${product.stock > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                  {product.stock}
                                </span>
                              </td>
                              <td className="py-3 flex gap-2">
                                <button onClick={() => handleEditProduct(product)} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors" title="تعديل">
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors" title="حذف">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                          {products.length === 0 && (
                            <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">لا توجد منتجات حالياً. أضف منتجك الأول!</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-full">
                  <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-2xl font-bold">إدارة الطلبات</h2>
                  </div>
                  <div className="overflow-x-auto">
                      <table className="w-full text-right text-sm">
                        <thead className="text-muted-foreground border-b">
                          <tr>
                            <th className="pb-3 font-medium">رقم الطلب</th>
                            <th className="pb-3 font-medium">العميل</th>
                            <th className="pb-3 font-medium">الإجمالي</th>
                            <th className="pb-3 font-medium">الحالة</th>
                            <th className="pb-3 font-medium">تحديث الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {orders.map((order) => (
                            <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                              <td className="py-4 font-medium">#{order.order_number}</td>
                              <td className="py-4">
                                <div>{order.shipping_full_name}</div>
                                <div className="text-xs text-muted-foreground">{order.shipping_phone}</div>
                              </td>
                              <td className="py-4 font-bold text-primary">{order.total} ج.م</td>
                              <td className="py-4">
                                {getStatusBadge(order.status)}
                              </td>
                              <td className="py-4">
                                <select 
                                  value={order.status}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="p-1 text-xs border rounded bg-background"
                                >
                                  <option value="pending">قيد الانتظار</option>
                                  <option value="processing">قيد التجهيز</option>
                                  <option value="shipped">تم الشحن</option>
                                  <option value="completed">مكتمل</option>
                                  <option value="cancelled">ملغي</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                          {orders.length === 0 && (
                            <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">لا توجد طلبات حتى الآن</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                </div>
              )}

              {activeTab === "customers" && (
                <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-full">
                  <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-2xl font-bold">إدارة العملاء</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-sm">
                      <thead className="text-muted-foreground border-b">
                        <tr>
                          <th className="pb-3 font-medium">اسم العميل</th>
                          <th className="pb-3 font-medium">رقم الهاتف</th>
                          <th className="pb-3 font-medium">عدد الطلبات</th>
                          <th className="pb-3 font-medium">إجمالي المدفوعات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {Array.from(
                          orders.reduce((acc, order) => {
                            const key = order.shipping_phone || order.user_id;
                            if (!acc.has(key)) {
                              acc.set(key, {
                                id: key,
                                name: order.shipping_full_name,
                                phone: order.shipping_phone,
                                ordersCount: 1,
                                totalSpent: order.total
                              });
                            } else {
                              const existing = acc.get(key);
                              existing.ordersCount += 1;
                              existing.totalSpent += order.total;
                              acc.set(key, existing);
                            }
                            return acc;
                          }, new Map()).values()
                        ).map((customer: any) => (
                          <tr key={customer.id} className="hover:bg-muted/50 transition-colors">
                            <td className="py-4 font-bold">{customer.name}</td>
                            <td className="py-4 font-mono">{customer.phone}</td>
                            <td className="py-4">
                              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-bold">
                                {customer.ordersCount} طلب
                              </span>
                            </td>
                            <td className="py-4 font-bold text-green-600 dark:text-green-400">
                              {customer.totalSpent} ج.م
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">لا يوجد عملاء حتى الآن</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-full">
                  <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-2xl font-bold">إعدادات الشحن</h2>
                    <button 
                      onClick={handleSaveShippingRates}
                      disabled={savingShipping}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center gap-2"
                    >
                      {savingShipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      حفظ الإعدادات
                    </button>
                  </div>
                  <div className="max-w-2xl">
                    <p className="text-muted-foreground mb-6">قم بتحديد تكلفة الشحن لكل محافظة (بالجنيه المصري). إذا تركت المحافظة فارغة، سيتم تطبيق "السعر الافتراضي لباقي المحافظات".</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الغربية", "المنوفية", "الدقهلية", "الشرقية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"].map(gov => (
                        <div key={gov} className="flex items-center gap-4 bg-background p-3 rounded-xl border">
                          <label className="font-bold flex-1">{gov}</label>
                          <input 
                            type="number"
                            placeholder="سعر الشحن" 
                            className="w-24 p-2 border rounded-lg text-center"
                            value={shippingRates[gov] !== undefined ? shippingRates[gov] : ''}
                            onChange={(e) => setShippingRates({...shippingRates, [gov]: e.target.value === '' ? undefined : Number(e.target.value)})}
                          />
                          <span className="text-muted-foreground text-sm">ج.م</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-8 pt-8 border-t">
                      <div className="flex items-center gap-4 bg-primary/10 p-4 rounded-xl border border-primary/20">
                        <label className="font-bold flex-1 text-lg">السعر الافتراضي لباقي المحافظات غير المسعرة</label>
                        <input 
                          type="number"
                          placeholder="السعر الافتراضي" 
                          className="w-24 p-2 border rounded-lg text-center font-bold"
                          value={shippingRates["default"] || 0}
                          onChange={(e) => setShippingRates({...shippingRates, ["default"]: Number(e.target.value)})}
                        />
                        <span className="text-muted-foreground font-bold">ج.م</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </div>

        </div>
      </div>
    </div>
  )
}
