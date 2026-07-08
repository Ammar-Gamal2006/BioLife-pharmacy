use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Search, Filter, Heart, ShoppingCart, Loader2 } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"

export default function ShopPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  
  const ITEMS_PER_PAGE = 9
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories')
        const json = await res.json()
        if (json.success) setCategories(json.data)
      } catch (err) {
        console.error("Failed to fetch categories", err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategories])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search)
      const q = urlParams.get('q')
      if (q) setSearchQuery(q)
      const cats = urlParams.getAll('category')
      if (cats.length > 0) setSelectedCategories(cats)
    }
  }, [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      params.append('perPage', ITEMS_PER_PAGE.toString())
      
      if (debouncedSearch) {
        params.append('search', debouncedSearch)
      }
      
      selectedCategories.forEach(cat => {
        params.append('category', cat)
      })

      const res = await fetch(`/api/products?${params.toString()}`)
      const json = await res.json()
      
      if (json.success) {
        setProducts(json.data)
        setTotalPages(Math.ceil(json.meta.total / ITEMS_PER_PAGE))
        setTotalCount(json.meta.total)
      }
    } catch (err) {
      console.error("Failed to fetch products", err)
    } finally {
      setLoading(false)
    }
  }, [currentPage, debouncedSearch, selectedCategories])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return (
    <div className="min-h-screen bg-secondary/30 pt-10 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-foreground mb-4">المتجر</h1>
          <p className="text-muted-foreground text-lg">
            تصفح جميع المنتجات المتاحة لدينا ({totalCount} منتج)
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className={`lg:w-1/4 ${isMobileFiltersOpen ? 'fixed inset-0 z-50 bg-background p-6 overflow-y-auto' : 'hidden lg:block'}`}>
            <div className="sticky top-24">
              <div className="flex items-center justify-between lg:hidden mb-6">
                <h2 className="text-2xl font-bold">تصفية</h2>
                <button onClick={() => setIsMobileFiltersOpen(false)} className="text-muted-foreground hover:text-foreground">
                  ✕
                </button>
              </div>

              <div className="mb-8">
                <h3 className="font-bold text-lg mb-4 text-foreground">الأقسام</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="rounded border-input text-primary focus:ring-primary h-5 w-5"
                      checked={selectedCategories.length === 0}
                      onChange={() => setSelectedCategories([])}
                    />
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors font-medium text-lg">
                      جميع الأقسام
                    </span>
                  </label>
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="rounded border-input text-primary focus:ring-primary h-5 w-5"
                        checked={selectedCategories.includes(cat.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCategories([...selectedCategories, cat.id])
                          } else {
                            setSelectedCategories(selectedCategories.filter(id => id !== cat.id))
                          }
                        }}
                      />
                      <span className="text-muted-foreground group-hover:text-foreground transition-colors font-medium text-lg">
                        {cat.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="mb-8 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="ابحث عن منتج..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-14 pl-4 pr-12 rounded-xl border border-input bg-background/50 focus:bg-background focus:ring-2 focus:ring-primary outline-none transition-all text-lg shadow-sm"
                />
              </div>
              <button
                onClick={() => setIsMobileFiltersOpen(true)}
                className="lg:hidden h-14 px-4 flex items-center justify-center gap-2 rounded-xl border border-input bg-background text-foreground font-bold shadow-sm"
              >
                <Filter className="w-5 h-5" />
                تصفية
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.length > 0 ? (
                  products.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-background rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full border border-border"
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
                              old_price: product.old_price, 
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

                      <div className="p-4 flex flex-col flex-grow">
                        <div className="text-xs font-bold text-primary mb-2">{product.category?.name}</div>
                        
                        <Link href={`/product/${product.id}`} className="block group-hover:text-primary transition-colors">
                          <h3 className="font-bold text-lg mb-2 line-clamp-2 text-foreground">{product.name}</h3>
                        </Link>
                        
                        <div className="mt-auto pt-4 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-2xl font-black text-foreground">
                              {product.price} <span className="text-sm text-muted-foreground">ج.م</span>
                            </span>
                            {product.old_price && (
                              <span className="text-sm text-muted-foreground line-through">
                                {product.old_price} ج.م
                              </span>
                            )}
                          </div>
                          <button 
                            onClick={(e) => {
                              e.preventDefault()
                              addToCart({
                                id: product.id,
                                name: product.name,
                                price: product.price,
                                image: product.images?.[0] || ''
                              }, 1)
                            }}
                            disabled={product.stock <= 0}
                            className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title={product.stock > 0 ? "أضف للسلة" : "نفذت الكمية"}
                          >
                            <ShoppingCart className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mb-6">
                      <Search className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">لا توجد منتجات تطابق بحثك.</h3>
                    <button
                      onClick={() => {
                        setSearchQuery("")
                        setSelectedCategories([])
                      }}
                      className="text-primary hover:underline font-bold"
                    >
                      مسح التصفية
                    </button>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-4">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 h-12 rounded-xl border border-input bg-background font-bold text-foreground hover:bg-accent disabled:opacity-50 transition-colors"
                  >
                    السابق
                  </button>
                  <span className="font-bold text-muted-foreground">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 h-12 rounded-xl border border-input bg-background font-bold text-foreground hover:bg-accent disabled:opacity-50 transition-colors"
                  >
                    التالي
                  </button>
                </div>
              )}
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
