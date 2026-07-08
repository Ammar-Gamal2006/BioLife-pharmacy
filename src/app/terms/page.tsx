export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-16 min-h-[60vh]">
      <h1 className="text-4xl font-bold mb-8 text-primary">الشروط والأحكام</h1>
      <div className="bg-card shadow-sm rounded-xl p-8 border prose prose-sm md:prose-base dark:prose-invert max-w-none">
        <p className="text-muted-foreground leading-relaxed mb-4">
          مرحباً بك في متجر "BioLife". باستخدامك لهذا الموقع، فإنك توافق على الشروط والأحكام التالية:
        </p>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4">
          <li>جميع المنتجات المعروضة تخضع لتوفرها في المخزون وقد تتغير بدون إشعار مسبق.</li>
          <li>نحتفظ بالحق في تعديل الأسعار في أي وقت لتتوافق مع السوق.</li>
          <li>يجب استخدام المنتجات وفقاً للإرشادات المرفقة معها، ونحن غير مسؤولين عن أي سوء استخدام من قبل العميل.</li>
          <li>يحق للعميل استرجاع المنتجات خلال 3 أيام من تاريخ الاستلام، بشرط أن تكون بحالتها الأصلية تماماً ولم يتم فتح العبوة أو استخدامها.</li>
        </ul>

      </div>
    </div>
  )
}
