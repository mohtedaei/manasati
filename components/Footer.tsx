export default function Footer() {
  return (
    <footer className="bg-[#FAFAF8] border-t border-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200">
          <div>
            <a
              href="#"
              className="font-serif text-2xl font-bold text-slate-900"
            >
              مهتدائي
            </a>
            <p className="text-sm text-slate-600 mt-2 max-w-md">
              منصة متخصصة في تصميم وتنضيد الكتب العربية واللاتينية، وإعداد ملفات الطباعة والنشر الرقمي الاحترافي.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <a href="#portfolio" className="hover:text-slate-900 transition-colors">
              أعمالنا
            </a>
            <a href="#lab" className="hover:text-slate-900 transition-colors">
              معمل القياسات
            </a>
            <a href="#services" className="hover:text-slate-900 transition-colors">
              الخدمات
            </a>
            <a href="#estimate" className="hover:text-slate-900 transition-colors">
              تقدير التكلفة
            </a>
            <a
              href="mailto:info@mohtedaei.com"
              dir="ltr"
              className="font-mono text-xs text-[#1E3A8A] hover:underline"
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
