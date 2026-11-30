import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-[#F5F4F0] border-t border-slate-300/80 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-300/80">
          <div>
            <a
              href="#"
              aria-label="مهتدائي — العودة للأعلى"
              className="relative flex items-center justify-center h-[52px] w-[128px] overflow-hidden"
            >
              <Image
                src="/assets/aistudio/_______1_97b61620.png"
                alt="شعار منصة مهتدائي MOHTADAEI"
                width={1772}
                height={1772}
                referrerPolicy="no-referrer"
                className="w-[220px] h-[220px] max-w-none shrink-0 pointer-events-none select-none"
              />
            </a>
            <p className="text-sm text-slate-600 mt-3 max-w-md">
              منصة متخصصة في تصميم وتنضيد الكتب العربية واللاتينية، وإعداد ملفات الطباعة والنشر الرقمي الاحترافي.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-700">
            <a href="#portfolio" className="hover:text-[#0B0F17] transition-colors">
              أعمالنا
            </a>
            <a href="#lab" className="hover:text-[#0B0F17] transition-colors">
              معمل التنضيد
            </a>
            <a href="#services" className="hover:text-[#0B0F17] transition-colors">
              الخدمات
            </a>
            <a href="#estimate" className="hover:text-[#0B0F17] transition-colors">
              تقدير التكلفة
            </a>
            <a
              href="mailto:info@mohtedaei.com"
              dir="ltr"
              className="font-mono text-xs text-[#1D4ED8] hover:underline"
            >
              info@mohtedaei.com
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© ٢٠٢٦ منصة مهتدائي لتصميم وتنضيد الكتب. جميع الحقوق محفوظة.</p>
          <p>إخراج طباعي ورقمي متكامل · RTL &amp; Multilingual Typesetting</p>
        </div>
      </div>
    </footer>
  );
}
