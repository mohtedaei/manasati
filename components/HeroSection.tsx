'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowLeft, Compass } from 'lucide-react';
import { HERO_SPREAD_IMAGE } from '@/lib/mohtedaei-data';

const HERO_METRICS = [
  { value: '+٤٢٠', label: 'كتاباً عربياً منضداً للطباعة والنشر الرقمي' },
  { value: '١٢ نظاماً', label: 'شبكياً قياسياً لمقاسات القطع العربي' },
  { value: '١٠٠٪', label: 'توافق مطبعي مع معيار PDF/X-4' },
  { value: '١٤ يوماً', label: 'متوسط تسليم الكتاب المتوسط كاملاً' },
];

export default function HeroSection() {
  return (
    <section className="relative pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-300/70 bg-[#F5F4F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split-screen Architectural Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-sm font-medium text-[#1D4ED8] mb-5">
                منصة مهتدائي للتنضيد والإخراج المطبعي · هندسة الكتاب العربي المعاصر
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#0B0F17] leading-[1.18] tracking-tight text-balance mb-6">
                نُهندس مخطوطاتك إلى كتبٍ تليق بالقراءة والاقتناء
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-[1.8] max-w-xl mb-8">
                نجمع في منصة مهتدائي بين دقة التنضيد العربي الاحترافي، ضبط الهوامش الذهبية، وتوازن الحواشي السفلية وعلامات التشكيل، لنقدّم للمؤلفين ودور النشر إصداراتٍ عربية متقنة جاهزة للمطبعة والنشر الإلكتروني.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <a
                  href="#estimate"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <span>ابدأ مشروع كتابك</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>

                <a
                  href="#lab"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#0B0F17] bg-white border border-slate-300 rounded-xl hover:border-[#0B0F17] transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <Compass className="w-4 h-4 text-[#1D4ED8]" />
                  <span>جرّب معمل الصفحات التفاعلي</span>
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-300/80 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
              <span>Adobe InDesign ME</span>
              <span aria-hidden="true">·</span>
              <span>XeLaTeX الأكاديمي</span>
              <span aria-hidden="true">·</span>
              <span>EPUB 3 RTL</span>
              <span aria-hidden="true">·</span>
              <span>تصميم الأغلفة والهويات</span>
            </div>
          </motion.div>

          {/* Dark Pressroom Stage Visual Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="h-full bg-[#0B0F17] rounded-2xl p-3 sm:p-4 flex flex-col justify-between border border-slate-800 shadow-[0_24px_60px_-20px_rgba(11,15,23,0.35)]">
              {/* Architectural Drafting Ruler Bar */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-2 pb-3 border-b border-slate-800 tabular-nums">
                <span>SPREAD VIEW · 170 × 240 MM</span>
                <span>MARGIN RATIO 1 : 1.618</span>
              </div>

              <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[410px] my-3 rounded-xl overflow-hidden bg-slate-900">
                <Image
                  src={HERO_SPREAD_IMAGE}
                  alt="نموذج كتاب عربي مفتوح منضد باحترافية على طاولة استوديو مع مسطرة قياس نحاسية"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0F17]/90 via-[#0B0F17]/40 to-transparent p-5">
                  <p className="text-xs sm:text-sm text-white font-medium">
                    نموذج صفحة مزدوجة · إصدار «تأملات في النفس والعقل» · ورق شامواه ٨٠ جم
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 px-2 pt-2 border-t border-slate-800">
                <span>ضبط علامات التشكيل والحواشي</span>
                <span className="font-mono text-slate-300">PDF/X-4 Ready</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Architectural Index Bar */}
        <div className="mt-12 pt-8 border-t border-slate-300/80 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HERO_METRICS.map((item) => (
            <div key={item.value} className="space-y-1.5">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#0B0F17] tabular-nums">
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
