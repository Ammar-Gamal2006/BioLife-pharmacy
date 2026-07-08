export const metadata = {
  title: 'الشروط والأحكام - BioLife',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-12 pb-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="bg-card p-8 md:p-12 rounded-3xl border shadow-sm">
          <h1 className="text-3xl md:text-4xl font-black text-foreground mb-8 pb-4 border-b">الشروط والأحكام</h1>
          
          <div className="space-y-8 text-muted-foreground leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">1. مقدمة</h2>
              <p>
                أهلاً بك في متجر BioLife. باستخدامك لهذا الموقع، فإنك توافق على الالتزام بالشروط والأحكام الموضحة أدناه. نرجو قراءتها بعناية قبل إجراء أي عملية شراء.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">2. المنتجات والخدمات</h2>
              <p>
                جميع المنتجات المعروضة على الموقع خاضعة للتوفر. نحتفظ بالحق في تعديل أو إيقاف أي منتج في أي وقت دون إشعار مسبق. الأسعار قابلة للتغيير، ولكن ذلك لن يؤثر على الطلبات التي تم تأكيدها مسبقاً.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">3. سياسة الدفع والشحن</h2>
              <p>
                نوفر الدفع عند الاستلام (Cash on Delivery) بالإضافة إلى التحويلات البنكية أو المحافظ الإلكترونية المتفق عليها مسبقاً. الشحن يتم عبر شركات شحن موثوقة ويخضع لرسوم تضاف إلى إجمالي قيمة الطلب ويتم توضيحها قبل تأكيد الشراء.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-foreground mb-3">4. سياسة الاسترجاع والاستبدال</h2>
              <ul className="list-disc list-inside space-y-2">
                <li>يمكن استرجاع المنتجات خلال 14 يوماً من تاريخ الاستلام بشرط أن تكون في حالتها الأصلية ولم يتم فتحها.</li>
                <li>يتحمل العميل مصاريف الشحن في حالة الاسترجاع إذا لم يكن هناك عيب مصنعي في المنتج.</li>
                <li>لا يمكن استرجاع بعض المنتجات الطبية أو التي تفسد بسرعة لأسباب صحية حفاظاً على السلامة العامة.</li>
              </ul >
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}