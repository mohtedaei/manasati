'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, Send } from 'lucide-react';
import type { ProjectCategory } from '@/lib/mohtedaei-data';
import {
  DEFAULT_PRICING_CONFIG,
  createQuoteOrderInFirestore,
  fetchPublicPricingConfig,
  type PricingConfigDoc,
} from '@/lib/mohtedaei-store';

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
  const [pricingConfig, setPricingConfig] = useState<PricingConfigDoc>(DEFAULT_PRICING_CONFIG);
  const [pageCount, setPageCount] = useState<number>(240);
  const [paperStockId, setPaperStockId] = useState<string>('chamois80');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['cover']);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicPricingConfig()
      .then((liveConfig) => {
        if (active && liveConfig) {
          setPricingConfig({
            bookTypes:
              liveConfig.bookTypes?.length > 0
                ? liveConfig.bookTypes
                : DEFAULT_PRICING_CONFIG.bookTypes,
            paperStocks:
              liveConfig.paperStocks?.length > 0
                ? liveConfig.paperStocks
                : DEFAULT_PRICING_CONFIG.paperStocks,
            addons: liveConfig.addons ?? DEFAULT_PRICING_CONFIG.addons,
          });
        }
      })
      .catch(() => {
        // Keep default pricing silently
      });
    return () => {
      active = false;
    };
  }, []);

  const BOOK_TYPES = pricingConfig.bookTypes;
  const PAPER_STOCKS = pricingConfig.paperStocks;
  const ADDONS = pricingConfig.addons;

  const activeType = BOOK_TYPES.find((t) => t.id === bookType) || BOOK_TYPES[0];
  const activePaper = PAPER_STOCKS.find((p) => p.id === paperStockId) || PAPER_STOCKS[0];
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
  const spineWidthMm = ((pageCount / 2) * activePaper.sheetThicknessMm + 0.8).toFixed(1);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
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

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    try {
      const addonLabels = ADDONS.filter((a) => selectedAddons.includes(a.id)).map(
        (a) => a.label
      );
      const estimatedRange = `$${estimatedMinUsd}–$${estimatedMaxUsd}`;

      const [dbResult, emailResult] = await Promise.allSettled([
        createQuoteOrderInFirestore({
          clientName: trimmedName,
          clientEmail: trimmedEmail,
          bookTitle: trimmedTitle,
          notes: notes.trim(),
          bookType,
          bookTypeLabel: activeType.label,
          pageCount,
          paperStockId: activePaper.id,
          paperStockLabel: activePaper.label,
          spineWidthMm,
          addons: addonLabels,
          estimatedRange,
          estimatedDays,
        }),
        fetch('/api/request-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            bookTitle: trimmedTitle,
            notes: notes.trim(),
            bookType,
            bookTypeLabel: activeType.label,
            pageCount,
            paperStockId: activePaper.id,
            paperStockLabel: activePaper.label,
            spineWidthMm,
            addons: addonLabels,
            estimatedRange,
            estimatedDays,
          }),
        }).then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok || !data?.ok) {
            throw new Error(data?.error || 'Email relay failed');
          }
          return data;
        }),
      ]);

      if (dbResult.status === 'rejected' && emailResult.status === 'rejected') {
        setErrorMsg('تعذر إرسال الطلب حالياً، يرجى المحاولة مرة أخرى.');
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg('تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <section id="estimate" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#1D4ED8] mb-2">
            حاسبة الكعب والتقدير الفوري
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0F17] text-balance mb-3">
            احسب عرض كعب الكتاب وتكلفة التنضيد قبل البدء
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            حدّد طبيعة الإصدار، عدد الصفحات، ونوع الورق لحساب التكلفة التقريبية وعرض الكعب بالمليمتر، ثم أرسل تفاصيل مخطوطك لنوافيك بعينة إخراج أولى مجانية.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Estimator + Spine Calculator */}
          <div className="lg:col-span-6 bg-[#F5F4F0] border border-slate-300/80 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <span className="block text-sm font-semibold text-[#0B0F17] mb-3">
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
                          ? 'bg-[#0B0F17] text-white border-[#0B0F17]'
                          : 'bg-white text-slate-700 border-slate-300/80 hover:border-slate-400'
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
                <label htmlFor="page-range" className="text-sm font-semibold text-[#0B0F17]">
                  ٢. عدد الصفحات التقديري
                </label>
                <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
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
                className="w-full accent-[#1D4ED8] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-nums">
                <span>٨٠ صفحة</span>
                <span>٤٠٠ صفحة</span>
                <span>٨٠٠ صفحة</span>
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#0B0F17] mb-2.5">
                ٣. وزن الورق (لحساب عرض الكعب)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PAPER_STOCKS.map((stock) => {
                  const active = stock.id === paperStockId;
                  return (
                    <button
                      key={stock.id}
                      type="button"
                      onClick={() => setPaperStockId(stock.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-white text-slate-700 border-slate-300/80 hover:border-slate-400'
                      }`}
                    >
                      {stock.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#0B0F17] mb-3">
                ٤. خدمات إضافية مدمجة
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
                          ? 'bg-white border-[#1D4ED8] text-[#0B0F17]'
                          : 'bg-white border-slate-300/80 text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            checked
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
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

            {/* Live Estimate Readout + Spine Width */}
            <div className="pt-5 border-t border-slate-300/80 grid grid-cols-3 gap-3 tabular-nums">
              <div className="p-3.5 rounded-xl bg-white border border-slate-300/80">
                <span className="block text-[11px] text-slate-500 mb-1">
                  النطاق التقديري
                </span>
                <span className="font-display text-lg sm:text-xl font-bold text-[#0B0F17]">
                  ${estimatedMinUsd}–${estimatedMaxUsd}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-slate-300/80">
                <span className="block text-[11px] text-slate-500 mb-1">
                  مدة التنفيذ
                </span>
                <span className="font-display text-lg sm:text-xl font-bold text-[#0B0F17]">
                  {estimatedDays} يوماً
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0F17] text-white border border-slate-800">
                <span className="block text-[11px] text-slate-400 mb-1">
                  عرض الكعب
                </span>
                <span className="font-mono text-lg sm:text-xl font-bold text-blue-400">
                  {spineWidthMm}mm
                </span>
              </div>
            </div>
          </div>

          {/* Validated Lead Capture Form */}
          <div className="lg:col-span-6 bg-white border border-slate-300/80 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0B0F17]">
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
                    className="px-5 py-2.5 text-sm font-medium text-[#1D4ED8] border border-[#1D4ED8] rounded-xl hover:bg-[#1D4ED8]/5 transition-colors cursor-pointer"
                  >
                    إرسال طلب مشروع آخر
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-4 border-b border-slate-200">
                  <h3 className="font-display text-2xl font-bold text-[#0B0F17]">
                    بيانات المشروع والتواصل
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    سيُرفق تقديرك الحالي ({activeType.label} · {pageCount} صفحة · كعب {spineWidthMm} مم) تلقائياً.
                  </p>
                </div>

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
                      className="w-full px-4 py-2.5 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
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
                      className="w-full px-4 py-2.5 text-sm text-left bg-[#F5F4F0] border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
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
                    className="w-full px-4 py-2.5 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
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
                    className="w-full px-4 py-2.5 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span>
                    {isSubmitting
                      ? 'جارٍ إرسال الطلب...'
                      : 'إرسال طلب التنضيد والحصول على عينة مجانية'}
                  </span>
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
