export const metadata = {
  title: 'سياسة الخصوصية - BioLife',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pt-12 pb-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="bg-card p-8 md:p-12 rounded-3xl border shadow-sm">
          <h1 className="text-3xl md:text-4xl font-black text-foreground mb-8 pb-4 border-b">سياسة الخصوصية</h1>
          
          <div className="space-y-8 text-muted-foreground leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">1. جمع المعلومات</h2>
              <p>
                في موقع BioLife، نأخذ خصوصيتك على محمل الجد. نقوم بجمع معلوماتك الأساسية (مثل الاسم، رقم الهاتف، والبريد الإلكتروني والعنوان) فقط عند قيامك بتسجيل الدخول أو إتمام عملية شراء لتسهيل توصيل الطلبات إليك.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">2. استخدام المعلومات</h2>
              <p>
                المعلومات التي نجمعها تُستخدم حصرياً للأغراض التالية:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-2">
                <li>تجهيز وإرسال الطلبات لعنوانك الصحيح.</li>
                <li>التواصل معك بخصوص حالة الطلب أو تحديثات الشحن.</li>
                <li>تحسين تجربة استخدامك للموقع عبر فهم تفضيلاتك.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">3. حماية البيانات</h2>
              <p>
                نحن نلتزم بحماية بياناتك الشخصية ونستخدم تقنيات التشفير الحديثة (مثل SSL) لتأمين عمليات تسجيل الدخول ومعلوماتك الخاصة. لن نقوم ببيع أو مشاركة بياناتك مع أي طرف ثالث خارج إطار شركات الشحن اللازمة لتوصيل طلبك.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">4. ملفات تعريف الارتباط (Cookies)</h2>
              <p>
                نستخدم ملفات تعريف الارتباط لتحسين أداء الموقع وتذكر محتويات سلة التسوق الخاصة بك حتى بعد إغلاقك للمتصفح. يمكنك إلغاء تفعيلها من إعدادات المتصفح الخاص بك إذا رغبت في ذلك.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}