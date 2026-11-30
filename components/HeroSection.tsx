'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { HERO_SPREAD_IMAGE } from '@/lib/mohtedaei-data';

const HERO_METRICS = [
  { value: '+٤٢٠', label: 'كتاباً منضداً للطباعة والنشر الرقمي' },
  { value: '١٢ نظاماً', label: 'شبكياً قياسياً للقطع العربي واللاتيني' },
  { value: '١٠٠٪', label: 'توافق مطبعي مع معيار PDF/X-4' },
  { value: '١٤ يوماً', label: 'متوسط تسليم الكتاب المتوسط كاملاً' },
];

export default function HeroSection() {
  return (
    <section className="pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split-screen Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-sm font-medium text-[#1E3A8A] mb-5">
                منصة مهتدائي للتنضيد والإخراج المطبعي · تأسست لمعايير النشر المحترف
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-slate-900 leading-[1.22] tracking-tight text-balance mb-6">
                نُحوّل مخطوطاتك إلى كتبٍ تليق بالقراءة والاقتناء
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-[1.75] max-w-xl mb-8">
                نجمع في منصة مهتدائي بين دقة التنضيد العربي واللاتيني، هندسة الهوامش الذهبية، وضبط الحواشي السفلية وعلامات التشكيل، لنقدّم للمؤلفين ودور النشر إصداراتٍ متوازنة جاهزة للمطبعة والنشر الإلكتروني.
              </p>

              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#estimate"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172D6B] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                >
                  <span>ابدأ مشروع كتابك</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>

                <a
                  href="#portfolio"
                  className="inline-flex items-center gap-2 py-2 text-sm font-medium text-slate-700 border-b border-slate-300 hover:text-slate-900 hover:border-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  تصفح نماذج الصفحات
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span>Adobe InDesign ME</span>
              <span aria-hidden="true">·</span>
              <span>XeLaTeX الأكاديمي</span>
              <span aria-hidden="true">·</span>
              <span>EPUB 3 RTL</span>
              <span aria-hidden="true">·</span>
              <span>تصميم الأغلفة والهويات</span>
            </div>
          </motion.div>

          {/* Dominant Visual Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[320px] sm:min-h-[420px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {/* Styled CSS fallback behind image */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                <span className="font-serif text-2xl font-bold text-slate-700">
                  مهتدائي لإخراج الكتب
                </span>
                <span className="text-sm text-slate-500 mt-2">
                  نموذج صفحة مزدوجة · القطع الكبير ١٧ × ٢٤ سم
                </span>
              </div>

              <Image
                src={HERO_SPREAD_IMAGE}
                alt="نموذج كتاب عربي مفتوح منضد باحترافية على طاولة استوديو مع مسطرة قياس نحاسية"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />

              {/* Subtle Editorial Caption Scrim */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent p-5 sm:p-6">
                <p className="text-xs sm:text-sm text-white/95 font-medium">
                  صفحة مزدوجة من إصدار «تأملات في النفس والعقل» · شبكة ١٧ × ٢٤ سم · ورق شامواه ٨٠ جم
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Proof Strip Below Hero Split */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HERO_METRICS.map((item) => (
            <div key={item.value} className="space-y-1.5">
              <div className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {item.value}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
