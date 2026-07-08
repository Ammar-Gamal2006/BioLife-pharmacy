"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Leaf, KeyRound, ArrowRight, Loader2 } from "lucide-react"
import { useState } from "react"
import { forgotPassword } from "@/lib/auth/actions"

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    try {
      const result = await forgotPassword(formData)
      if (result?.error) {
        setError(result.error)
      } else if (result?.success) {
        setSuccess(result.success)
        ;(e.target as HTMLFormElement).reset()
      }
    } catch (err) {
      setError("حدث خطأ غير متوقع")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-secondary/30">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 bg-card p-8 md:p-10 rounded-3xl border shadow-lg"
      >
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 flex items-center justify-center rounded-2xl mb-4">
            <KeyRound className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">استعادة كلمة المرور</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور
          </p>
        </div>
        
        {error && (
          <div className="bg-destructive/10 text-destructive text-sm font-medium p-3 rounded-xl border border-destructive/20 text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm font-medium p-3 rounded-xl border border-green-200 dark:border-green-800 text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-foreground mb-1">البريد الإلكتروني</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all text-left"
                placeholder="name@gmail.com"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 shadow-md transition-all hover:-translate-y-1 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? "جاري الإرسال..." : "إرسال الرابط"}
            </button>
          </div>
        </form>

        <div className="text-center mt-6">
          <Link href="/login" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-2">
            <ArrowRight className="w-4 h-4" />
            العودة لتسجيل الدخول
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
