'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { sanitizeText } from '@/lib/security/sanitize'

// ============ Validation Schemas ============

const signUpSchema = z.object({
  fullName: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل').max(100),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
})

const signInSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

const forgotPasswordSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
})

const resetPasswordSchema = z.object({
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
})

// ============ Server Actions ============

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    fullName: formData.get('name') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Validate input
  const result = signUpSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { fullName, email, password } = result.data

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: sanitizeText(fullName),
      },
    },
  })

  if (error) {
    console.error("Supabase SignUp Error:", error)
    if (error.message.includes('already registered')) {
      return { error: 'هذا البريد الإلكتروني مسجل بالفعل' }
    }
    return { error: `خطأ من الخادم: ${error.message}` }
  }

  // Redirect to login page with a success message
  // Sign out first to prevent auto-login (user should login manually)
  await supabase.auth.signOut()
  redirect('/login?registered=true')
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  // Validate input
  const result = signInSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { email, password } = result.data

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    console.error("Supabase SignIn Error:", error.message)
    if (error.message.includes('Email not confirmed')) {
      return { error: 'بريدك الإلكتروني غير مؤكد. يرجى فتح بريدك الإلكتروني والضغط على رابط التأكيد الذي تم إرساله إليك.' }
    }
    return { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }
  }

  // Check for redirect parameter
  const redirectTo = formData.get('redirect') as string
  redirect(redirectTo || '/dashboard')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function forgotPassword(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    email: formData.get('email') as string,
  }

  // Validate input
  const result = forgotPasswordSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { email } = result.data

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL ? '' : 'http://localhost:3000'}/auth/callback?type=recovery`,
  })

  if (error) {
    return { error: 'حدث خطأ. يرجى المحاولة مرة أخرى.' }
  }

  return { success: 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني' }
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()

  const rawData = {
    password: formData.get('password') as string,
  }

  // Validate input
  const result = resetPasswordSchema.safeParse(rawData)
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const { password } = result.data

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    return { error: 'حدث خطأ أثناء تحديث كلمة المرور. يرجى المحاولة مرة أخرى.' }
  }

  return { success: 'تم تحديث كلمة المرور بنجاح!' }
}
