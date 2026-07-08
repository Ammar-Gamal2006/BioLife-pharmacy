export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16 min-h-[60vh]">
      <h1 className="text-4xl font-bold mb-8 text-primary">تواصل معنا</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-card shadow-sm rounded-xl p-8 border">
          <p className="text-lg text-muted-foreground leading-relaxed mb-6">
            يسعدنا تواصلك معنا دائماً للإجابة على استفساراتك أو لتلقي مقترحاتك التي تهمنا.
          </p>
          <div className="space-y-4">
            <p className="flex items-center gap-3">
              <span className="font-bold w-32">البريد الإلكتروني:</span> 
              <span className="text-muted-foreground">Biomedecal@gmail.com</span>
            </p>
            <p className="flex items-center gap-3">
              <span className="font-bold w-32">رقم الهاتف:</span> 
              <div className="flex flex-col">
                <span className="text-muted-foreground" dir="ltr">01002897527</span>
                <span className="text-muted-foreground" dir="ltr">01114511873</span>
              </div>
            </p>
            <p className="flex items-center gap-3">
              <span className="font-bold w-32">ساعات العمل:</span> 
              <span className="text-muted-foreground">طوال أيام الأسبوع على مدار 24 ساعة</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
