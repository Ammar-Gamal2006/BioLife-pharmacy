"use client"

import { motion } from "framer-motion"
import { Phone, MapPin, Mail, Clock } from "lucide-react"

export function ContactSection() {
  return (
    <section className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            نحن هنا <span className="text-primary">لخدمتك</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            لا تتردد في التواصل معنا لأي استفسار أو مساعدة. فريقنا متاح للرد عليك بأسرع وقت ممكن.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Contact Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Phone className="w-6 h-6" />
              </div>
              <h3 className="font-bold mb-2">رقم الهاتف</h3>
              <p className="text-muted-foreground text-sm" dir="ltr">01002897527</p>
              <p className="text-muted-foreground text-sm" dir="ltr">01114511873</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-bold mb-2">البريد الإلكتروني</h3>
              <p className="text-muted-foreground text-sm">Biomedecal@gmail.com</p>
            </motion.div>



            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-bold mb-2">ساعات العمل</h3>
              <p className="text-muted-foreground text-sm">طوال أيام الأسبوع</p>
              <p className="text-muted-foreground text-sm">على مدار 24 ساعة</p>
            </motion.div>
          </div>



        </div>
      </div>
    </section>
  )
}
