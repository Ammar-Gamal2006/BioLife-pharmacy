"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Search, Filter, SlidersHorizontal, Heart, ShoppingCart, Loader2 } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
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

interface Category {
  id: string
  name: string
  slug: string
}

export default function ShopPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  
  const ITEMS_PER_PAGE = 9
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  // Fetch Categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories')
        const json = await res.json()
        if (json.success) {
          setCategories(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch categories", err)
      }
    }
    fetchCategories()
  }, [])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1) // reset page on search
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategories])

  // URL params initialization (optional)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search)
      const q = urlParams.get('q')
      if (q) setSearchQuery(q)
      const cats = urlParams.getAll('category')
      if (cats.length > 0) setSelectedCategories(cats)
    }
  }, [])

  // Fetch Products
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      // Build query string
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      params.append('perPage', ITEMS_PER_PAGE.toString())
      
      if (debouncedSearch) {
        params.append('search', debouncedSearch)
      }
      
      // If multiple categories are selected, the API expects a single category filter or we can pass multiple if API supported it.
      // Since our API currently supports single category via slug/id, we'll take the first one, or we can just filter client-side for multiple.
      // Let's modify to use the first selected category for server-side if present.
      if (selectedCategories.length === 1) {
        const cat = categories.find(c => c.name === selectedCategories[0])
        if (cat) params.append('category', cat.slug)
      }

      const res = await fetch(`/api/products?${params.toString()}`)
      const json = await res.json()
      
      if (json.success) {
        let fetchedProducts = json.data
        // If multiple categories are selected, filter client-side for the rest since API might only take one
        if (selectedCategories.length > 1) {
           fetchedProducts = fetchedProducts.filter((p: Product) => selectedCategories.includes(p.category?.name))
        }
        setProducts(fetchedProducts)
        setTotalPages(json.totalPages)
        setTotalCount(json.totalCount)
      }
    } catch (error) {
      console.error("Failed to fetch products:", error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, debouncedSearch, selectedCategories, categories])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])


  const toggleCategory = (catName: string) => {
    if (catName === "الكل") {
      setSelectedCategories([])
      return
    }
    setSelectedCategories(prev => 
      prev.includes(catName) ? prev.filter(c => c !== catName) : [...prev, catName]
    )
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">المتجر</h1>
          <p className="text-muted-foreground">تصفح جميع المنتجات المتاحة لدينا ({totalCount} منتج)</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="ابحث عن منتج..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>
          <button 
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
            className="md:hidden flex items-center justify-center w-11 h-11 border rounded-lg bg-background"
          >
            <SlidersHorizontal className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 shrink-0 ${isMobileFiltersOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-card border rounded-2xl p-6 sticky top-24">
            
            <div className="flex items-center gap-2 mb-6 font-bold text-lg border-b pb-4">
              <Filter className="w-5 h-5 text-primary" />
              تصفية المنتجات
            </div>

            {/* Categories Filter */}
            <div className="mb-8">
              <h3 className="font-bold mb-4">الأقسام</h3>
              <div className="space-y-3">
                {/* 'All' option */}
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-input text-primary focus:ring-primary" 
                    checked={selectedCategories.length === 0}
                    onChange={() => toggleCategory("الكل")}
                  />
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">الكل</span>
                </label>

                {/* Dynamic categories */}
                {categories.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.name);
                  return (
                    <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-input text-primary focus:ring-primary" 
                        checked={isChecked}
                        onChange={() => toggleCategory(cat.name)}
                      />
                      <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{cat.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

          </div>
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          {/* Active Filters Summary */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-sm text-muted-foreground">التصفية النشطة:</span>
            {selectedCategories.length === 0 ? (
              <div className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                الكل
              </div>
            ) : (
              selectedCategories.map(cat => (
                <div key={cat} className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                  {cat}
                  <button onClick={() => toggleCategory(cat)} className="mr-2 hover:text-destructive">×</button>
                </div>
              ))
            )}
            {selectedCategories.length > 0 && (
              <button onClick={() => setSelectedCategories([])} className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 mr-2">مسح الكل</button>
            )}
          </div>

          {loading ? (
             <div className="flex justify-center items-center py-24">
               <Loader2 className="w-8 h-8 animate-spin text-primary" />
             </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-muted-foreground">
                    عذراً، لم يتم العثور على منتجات تطابق بحثك.
                  </div>
                ) : (
                  products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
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
                          className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors group/btn"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2 flex-wrap">
                  <button 
                    onClick={() => {
                      setCurrentPage(prev => Math.max(1, prev - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === 1}
                    className="w-10 h-10 rounded-xl border flex items-center justify-center hover:bg-accent disabled:opacity-50 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 rotate-180" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                  
                  {[...Array(totalPages)].map((_, i) => {
                    // Show max 5 pages around current page
                    if (
                      i + 1 === 1 || 
                      i + 1 === totalPages || 
                      (i + 1 >= currentPage - 1 && i + 1 <= currentPage + 1)
                    ) {
                      return (
                        <button 
                          key={i}
                          onClick={() => {
                            setCurrentPage(i + 1);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${currentPage === i + 1 ? 'bg-primary text-primary-foreground font-bold' : 'hover:bg-accent font-medium'}`}
                        >
                          {i + 1}
                        </button>
                      );
                    } else if (
                      i + 1 === currentPage - 2 || 
                      i + 1 === currentPage + 2
                    ) {
                      return <span key={i} className="mx-1 text-muted-foreground">...</span>;
                    }
                    return null;
                  })}

                  <button 
                    onClick={() => {
                      setCurrentPage(prev => Math.min(totalPages, prev + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 rounded-xl border flex items-center justify-center hover:bg-accent disabled:opacity-50 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 rotate-180" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  )
}
