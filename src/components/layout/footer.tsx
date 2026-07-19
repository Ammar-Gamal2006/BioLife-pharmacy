import Link from "next/link"
import { Globe, MessageCircle, Share2, MapPin, Phone, Mail, Leaf } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-secondary/50 border-t pt-16 pb-8 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          
          {/* Column 1: Store Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group mb-6">
              <img src="/logo.png" alt="BioLife" className="h-20 w-auto object-contain" />
              <span className="text-2xl font-black tracking-tight text-foreground">
                BioLife
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              متجرك الموثوق للأعشاب والأدوية ومستحضرات التجميل والمنتجات الزراعية
            </p>

          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-6">روابط سريعة</h3>
            <ul className="space-y-4">

              <li>
                <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">الشروط والأحكام</Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">سياسة الخصوصية</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div>
            <h3 className="font-bold text-lg mb-6">الأقسام</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/shop" className="text-sm text-muted-foreground hover:text-primary transition-colors">الأعشاب والزيوت الطبيعية</Link>
              </li>
              <li>
                <Link href="/shop" className="text-sm text-muted-foreground hover:text-primary transition-colors">الأدوية والمكملات</Link>
              </li>
              <li>
                <Link href="/shop" className="text-sm text-muted-foreground hover:text-primary transition-colors">المنتجات البيطرية والزراعية</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="font-bold text-lg mb-6">معلومات التواصل</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <a href="tel:01002897527" dir="ltr" className="hover:text-primary transition-colors">01002897527</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <a href="tel:01114511873" dir="ltr" className="hover:text-primary transition-colors">01114511873</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <a href="https://mail.google.com/mail/?view=cm&to=Biomedecal@gmail.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Biomedecal@gmail.com</a>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 bg-destructive/5 border border-destructive/20 rounded-lg p-4 text-center max-w-4xl mx-auto">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-destructive font-bold">إخلاء مسؤولية طبي: </strong> 
            المحتوى والمنتجات المعروضة على هذا الموقع مخصصة للأغراض المعلوماتية والتجارية فقط ولا تُعد بديلاً عن التشخيص أو العلاج الطبي المتخصص. يجب دائمًا قراءة النشرة الداخلية والتوجيهات المرفقة بالمنتج قبل الاستخدام. لا يتحمل الموقع أي مسؤولية عن أي ضرر ناتج عن سوء استخدام المنتجات أو الاعتماد الخاطئ على المعلومات الواردة فيه.
          </p>
        </div>

        <div className="border-t mt-8 pt-8 flex justify-center items-center">
          <p className="text-sm text-muted-foreground text-center w-full">
            &copy; {new Date().getFullYear()} BioLife. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  )
}
