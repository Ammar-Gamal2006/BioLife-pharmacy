export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-16 min-h-[60vh]">
      <h1 className="text-4xl font-bold mb-8 text-primary">سياسة الخصوصية</h1>
      <div className="bg-card shadow-sm rounded-xl p-8 border prose prose-sm md:prose-base dark:prose-invert max-w-none">
        <p className="text-muted-foreground leading-relaxed mb-4">
          في متجر "BioLife"، نولي اهتماماً كبيراً بخصوصية بياناتك وسريتها، ونلتزم بحمايتها وفق أعلى المعايير.
        </p>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4">
          <li>نقوم بجمع البيانات الأساسية فقط (الاسم، العنوان، ورقم الهاتف) لإتمام عملية الشراء والتوصيل بنجاح.</li>
          <li>لا نقوم بمشاركة أو بيع معلوماتك الشخصية لأي جهات أو أطراف ثالثة لأغراض تسويقية.</li>
          <li>نستخدم ملفات تعريف الارتباط (Cookies) وغيرها من التقنيات لتحسين أداء الموقع وتقديم تجربة تصفح أسرع وأكثر ملاءمة لك.</li>
        </ul>
        <p className="text-muted-foreground">
          باستخدامك لموقعنا، فإنك توافق على سياسة جمع واستخدام البيانات الموضحة هنا. قد نقوم بتحديث هذه السياسة من حين لآخر.
        </p>
      </div>
    </div>
  )
}
