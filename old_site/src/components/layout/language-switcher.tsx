use client"

import { useLocale } from 'next-intl'
import { useRouter, usePathname } from 'next/navigation'
import { useTransition } from 'react'

export function LanguageSwitcher() {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()

  const onSelectChange = (newLocale: string) => {
    startTransition(() => {
      // Very basic locale switching by replacing the prefix
      const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`)
      router.replace(newPathname)
    })
  }

  return (
    <select
      value={locale}
      disabled={isPending}
      onChange={(e) => onSelectChange(e.target.value)}
      className="bg-transparent text-sm font-bold border rounded-md p-1 outline-none focus:ring-2 focus:ring-primary"
    >
      <option value="ar">العربية</option>
      <option value="en">English</option>
    </select>
  )
}
