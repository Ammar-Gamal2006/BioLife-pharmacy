import { Leaf, Award, ShieldCheck, Users } from "lucide-react"

export const metadata = {
  title: 'من نحن - BioLife',
  description: 'تعرف على شركة بايو لايف (BioLife) الرائدة في مجال الأعشاب الطبية، الزيوت الطبيعية، المكملات الغذائية، والأدوية البيطرية والزراعية.',
}

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-12 pb-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-6">
            <Leaf className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-foreground mb-6">عن شركة BioLife</h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            نحن شركة رائدة في تقديم الحلول الطبيعية المتكاملة. نهدف إلى تعزيز صحة الإنسان والحيوان والنبات من خلال منتجات آمنة، فعالة، وعالية الجودة مستخلصة من الطبيعة.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-card p-8 rounded-3xl border shadow-sm text-center">
            <Award className="w-12 h-12 text-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-4">جودة عالية</h3>
            <p className="text-muted-foreground">نلتزم بأعلى معايير الجودة العالمية في اختيار وتصنيع منتجاتنا لضمان الفعالية والأمان.</p>
          </div>
          <div className="bg-card p-8 rounded-3xl border shadow-sm text-center">
            <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-4">موثوقية وأمان</h3>
            <p className="text-muted-foreground">جميع منتجاتنا خاضعة للرقابة الصارمة ومسجلة رسمياً لضمان خلوها من أي أضرار.</p>
          </div>
          <div className="bg-card p-8 rounded-3xl border shadow-sm text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-4">خدمة متميزة</h3>
            <p className="text-muted-foreground">نسعى دائماً لإرضاء عملائنا وتقديم الدعم والاستشارات الفنية لضمان أفضل استفادة.</p>
          </div>
        </div>

        <div className="bg-primary/5 rounded-3xl p-8 md:p-12">
          <h2 className="text-3xl font-bold mb-6">رؤيتنا ورسالتنا</h2>
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              <strong>رؤيتنا:</strong> أن نكون الخيار الأول والشركة الأكثر موثوقية في مجال الأعشاب الطبيعية والمنتجات العلاجية الآمنة في المنطقة.
            </p>
            <p>
              <strong>رسالتنا:</strong> تقديم منتجات طبيعية 100% تساهم في تحسين جودة الحياة، والابتعاد عن الكيماويات الضارة، وتوفير بدائل صحية وفعالة للإنسان والحيوان والزراعة.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}