'use client';

import { useState } from 'react';
import { Check, Send } from 'lucide-react';
import type { ProjectCategory } from '@/lib/mohtedaei-data';

const BOOK_TYPES: {
  id: Exclude<ProjectCategory, 'all'>;
  label: string;
  basePerPageUsd: number;
  baseDays: number;
}[] = [
  { id: 'novel', label: 'رواية أو كتاب أدبي', basePerPageUsd: 1.1, baseDays: 6 },
  { id: 'heritage', label: 'كتاب تراثي أو محقّق بحواشٍ', basePerPageUsd: 1.75, baseDays: 10 },
  { id: 'academic', label: 'كتاب علمي أو رسالة جامعية (XeLaTeX)', basePerPageUsd: 2.1, baseDays: 12 },
  { id: 'identity', label: 'كتاب مصور أو هوية سلسلة إصدارات', basePerPageUsd: 2.4, baseDays: 14 },
];

const ADDONS = [
  { id: 'cover', label: 'تصميم غلاف احترافي جاهز للطباعة', priceUsd: 120, extraDays: 3 },
  { id: 'epub', label: 'إصدار نسخة رقمية تفاعلية (EPUB 3 RTL)', priceUsd: 85, extraDays: 2 },
  { id: 'index', label: 'بناء الفهارس التحليلية (أعلام وموضوعات)', priceUsd: 70, extraDays: 2 },
];

interface QuoteEstimatorSectionProps {
  bookType: Exclude<ProjectCategory, 'all'>;
  onBookTypeChange: (cat: Exclude<ProjectCategory, 'all'>) => void;
  notes: string;
  onNotesChange: (value: string) => void;
}

export default function QuoteEstimatorSection({
  bookType,
  onBookTypeChange,
  notes,
  onNotesChange,
}: QuoteEstimatorSectionProps) {
  const [pageCount, setPageCount] = useState<number>(240);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['cover']);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeType = BOOK_TYPES.find((t) => t.id === bookType) || BOOK_TYPES[0];
  const addonsCost = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + a.priceUsd,
    0
  );
  const addonsDays = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + a.extraDays,
    0
  );

  const estimatedTotalUsd = Math.round(pageCount * activeType.basePerPageUsd + addonsCost);
  const estimatedMinUsd = Math.max(90, Math.round(estimatedTotalUsd * 0.9));
  const estimatedMaxUsd = Math.round(estimatedTotalUsd * 1.12);
  const estimatedDays = activeType.baseDays + Math.ceil(pageCount / 120) + addonsDays;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedTitle = bookTitle.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صالح للتواصل.');
      return;
    }

    if (trimmedTitle.length < 2) {
      setErrorMsg('يرجى كتابة عنوان الكتاب أو المخطوط.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <section id="estimate" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#1E3A8A] mb-2">
            التقدير الفوري وطلب التنفيذ
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 text-balance mb-3">
            احسب تكلفة تنضيد كتابك وأرسل تفاصيل المخطوط
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            حدّد طبيعة الكتاب وعدد الصفحات التقريبي للحصول على تقدير مباشر للمدة والتكلفة، ثم أرسل بياناتك لنوافيك بنموذج عينة أولى مجانية من فصل واحد.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Estimator */}
          <div className="lg:col-span-6 bg-[#FAFAF8] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <span className="block text-sm font-semibold text-slate-900 mb-3">
                ١. نوع الإصدار
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BOOK_TYPES.map((type) => {
                  const active = bookType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => onBookTypeChange(type.id)}
                      className={`text-right px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="page-range" className="text-sm font-semibold text-slate-900">
                  ٢. عدد الصفحات التقديري
                </label>
                <span className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums">
                  {pageCount} صفحة
                </span>
              </div>
              <input
                id="page-range"
                type="range"
                min={80}
                max={800}
                step={20}
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value))}
                className="w-full accent-[#1E3A8A] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-nums">
                <span>٨٠ صفحة</span>
                <span>٤٠٠ صفحة</span>
                <span>٨٠٠ صفحة</span>
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-900 mb-3">
                ٣. خدمات إضافية مدمجة
              </span>
              <div className="space-y-2.5">
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-right text-sm transition-colors cursor-pointer ${
                        checked
                          ? 'bg-white border-[#1E3A8A] text-slate-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            checked
                              ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <span className="font-medium">{addon.label}</span>
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        +${addon.priceUsd}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Estimate Readout */}
            <div className="pt-5 border-t border-slate-200 grid grid-cols-2 gap-4 tabular-nums">
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <span className="block text-xs text-slate-500 mb-1">
                  النطاق التقديري للتكلفة
                </span>
                <span className="font-serif text-2xl font-bold text-slate-900">
                  ${estimatedMinUsd} – ${estimatedMaxUsd}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <span className="block text-xs text-slate-500 mb-1">
                  مدة التنفيذ المتوقعة
                </span>
                <span className="font-serif text-2xl font-bold text-slate-900">
                  {estimatedDays} يوم عمل
                </span>
              </div>
            </div>
          </div>

          {/* Validated Lead Capture Form */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  تم استلام طلبك في منصة مهتدائي بنجاح
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  شكراً لك يا {name}. سيقوم فريق التنضيد بمراجعة تفاصيل كتاب «{bookTitle}» والتواصل معك عبر البريد الإلكتروني ({email}) خلال ٢٤ ساعة مع خطة العمل وعينة الإخراج المقترحة.
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setBookTitle('');
                      onNotesChange('');
                    }}
                    className="px-5 py-2.5 text-sm font-medium text-[#1E3A8A] border border-[#1E3A8A] rounded-lg hover:bg-[#1E3A8A]/5 transition-colors cursor-pointer"
                  >
                    إرسال طلب مشروع آخر
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-4 border-b border-slate-200">
                  <h3 className="font-serif text-2xl font-bold text-slate-900">
                    بيانات المشروع والتواصل
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    سيُرفق تقديرك الحالي ({activeType.label} · {pageCount} صفحة) مع الطلب تلقائياً.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      الاسم الكامل
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="د. عبد الله المنصور"
                      className="w-full px-4 py-2.5 text-sm bg-[#FAFAF8] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      البريد الإلكتروني
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      dir="ltr"
                      className="w-full px-4 py-2.5 text-sm text-left bg-[#FAFAF8] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="book-title"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    عنوان الكتاب أو المشروع
                  </label>
                  <input
                    id="book-title"
                    type="text"
                    required
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="مثال: المدخل إلى تاريخ العمارة الإسلامية"
                    className="w-full px-4 py-2.5 text-sm bg-[#FAFAF8] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-notes"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    ملاحظات حول الجداول، الصور، أو مقاس القطع المطلوب
                  </label>
                  <textarea
                    id="project-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => onNotesChange(e.target.value)}
                    placeholder="اذكر إن كان الكتاب يحتوي على حواشٍ سفلية كثيرة، أو معادلات، أو صور ملونة..."
                    className="w-full px-4 py-2.5 text-sm bg-[#FAFAF8] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172D6B] transition-colors cursor-pointer"
                >
                  <span>إرسال طلب التنضيد والحصول على عينة مجانية</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
