import { Mail, Phone, MapPin, Send } from "lucide-react"

export const metadata = {
  title: 'اتصل بنا - BioLife',
  description: 'تواصل مع فريق الدعم في بايو لايف (BioLife). نحن هنا للإجابة على استفساراتكم.',
}

export default function ContactPage() {
  return (
    <div className="min-h-screen pt-12 pb-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-foreground mb-6">تواصل معنا</h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            نحن هنا لخدمتك! يسعدنا استقبال استفساراتكم واقتراحاتكم في أي وقت.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card p-6 rounded-3xl border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">رقم الهاتف</h3>
                <p className="text-muted-foreground" dir="ltr">01002897527</p>
                <p className="text-muted-foreground" dir="ltr">01114511873</p>
              </div>
            </div>

            <div className="bg-card p-6 rounded-3xl border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">البريد الإلكتروني</h3>
                <a href="https://mail.google.com/mail/?view=cm&to=Biomedecal@gmail.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                  Biomedecal@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-card p-6 rounded-3xl border shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">العنوان</h3>
                <p className="text-muted-foreground leading-relaxed">
                  جمهورية مصر العربية
                  <br />
                  يتم التوصيل لجميع المحافظات
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-card p-8 rounded-3xl border shadow-sm">
            <h2 className="text-2xl font-bold mb-6">أرسل لنا رسالة</h2>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">الاسم بالكامل</label>
                  <input type="text" id="name" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all" placeholder="الاسم الكامل" />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">رقم الهاتف</label>
                  <input type="tel" id="phone" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all text-left" placeholder="01xxxxxxxxx" dir="ltr" />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">الموضوع</label>
                <input type="text" id="subject" className="w-full h-12 px-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all" placeholder="موضوع الرسالة" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">الرسالة</label>
                <textarea id="message" rows={5} className="w-full p-4 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none" placeholder="اكتب رسالتك هنا..."></textarea>
              </div>
              <button type="button" className="w-full md:w-auto px-8 h-12 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all">
                <Send className="w-5 h-5" />
                إرسال الرسالة
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}