use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingCart, User, Menu, X, Heart } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"
import { createClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { cartCount } = useCart()
  const { wishlistCount } = useWishlist()

  useEffect(() => {
    const supabase = createClient()
    
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }
    
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const navLinks = [
    { name: "الرئيسية", href: "/" },
    { name: "المتجر", href: "/shop" },
    { name: "الأقسام", href: "/#categories" },
    { name: "من نحن", href: "/about" },
    { name: "اتصل بنا", href: "/contact" },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center gap-1 sm:gap-2 group">
              <img src="/logo.png" alt="BioLife" className="h-14 md:h-20 w-auto object-contain" />
              <span className="text-xl md:text-2xl font-black tracking-tight text-foreground">
                BioLife
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-lg font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4">
            
            <ThemeToggle />
            
            {!loading && (
              user ? (
                <Link href="/dashboard" className="p-2 text-primary hover:text-primary/80 transition-colors rounded-full hover:bg-accent bg-primary/10">
                  <User className="h-5 w-5" />
                  <span className="sr-only">حسابي</span>
                </Link>
              ) : (
                <Link href="/login" className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-accent">
                  <User className="h-5 w-5" />
                  <span className="sr-only">تسجيل الدخول</span>
                </Link>
              )
            )}

            <Link href="/wishlist" className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-accent relative">
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
            
            <Link href="/cart" className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary transition-colors px-4 py-2 rounded-full font-bold">
              <ShoppingCart className="h-5 w-5" />
              <span>{cartCount}</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-4 md:hidden">
            <Link href="/cart" className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary transition-colors px-3 py-1.5 rounded-full font-bold">
              <ShoppingCart className="h-5 w-5" />
              <span>{cartCount}</span>
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-foreground"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-lg font-bold text-muted-foreground hover:text-primary p-3 rounded-md hover:bg-accent transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                
                <div className="h-px bg-border my-2" />
                
                <div className="flex items-center gap-4 p-3">
                  <span className="text-lg font-bold text-muted-foreground">المظهر:</span>
                  <ThemeToggle />
                </div>
                
                <Link
                  href="/wishlist"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 text-lg font-bold text-muted-foreground hover:text-primary p-3 rounded-md hover:bg-accent transition-colors"
                >
                  <Heart className="h-5 w-5" />
                  المفضلة
                  {wishlistCount > 0 && (
                    <span className="mr-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                {!loading && (
                  user ? (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 text-lg font-bold text-muted-foreground hover:text-primary p-3 rounded-md hover:bg-accent transition-colors"
                      >
                        <User className="h-5 w-5" />
                        لوحة التحكم
                      </Link>
                      <button
                        onClick={() => {
                          handleLogout()
                          setIsMobileMenuOpen(false)
                        }}
                        className="flex items-center gap-3 text-lg font-bold text-destructive p-3 rounded-md hover:bg-destructive/10 transition-colors text-right w-full"
                      >
                        تسجيل الخروج
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-lg font-bold text-muted-foreground hover:text-primary p-3 rounded-md hover:bg-accent transition-colors"
                    >
                      <User className="h-5 w-5" />
                      تسجيل الدخول
                    </Link>
                  )
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}