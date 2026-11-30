'use client';

import { useState } from 'react';
import { Grid, BookOpen, Type, Columns2 } from 'lucide-react';
import { TRIM_PRESETS } from '@/lib/mohtedaei-data';

export default function TypesettingLab() {
  const [selectedPresetId, setSelectedPresetId] = useState<'large' | 'medium' | 'pocket'>('large');
  const [layoutMode, setLayoutMode] = useState<'typeset' | 'raw'>('typeset');
  const [showGrid, setShowGrid] = useState(true);
  const [showDiacritics, setShowDiacritics] = useState(true);
  const [bodyFont, setBodyFont] = useState<'serif' | 'sans'>('serif');

  const preset =
    TRIM_PRESETS.find((item) => item.id === selectedPresetId) || TRIM_PRESETS[0];

  const spreadWidthClass =
    selectedPresetId === 'large'
      ? 'max-w-3xl'
      : selectedPresetId === 'medium'
        ? 'max-w-2xl'
        : 'max-w-xl';

  return (
    <section
      id="lab"
      className="py-16 lg:py-24 border-b border-slate-800 bg-[#0B0F17] text-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-400 mb-2">
              غرفة المعاينة المباشرة · معمل هندسة الصفحة
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance mb-4">
              قارن بين المخطوط الخام وإخراج مهتدائي قبل الطباعة
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              بدّل بين شكل النص العادي في معالجات النصوص وبين الإخراج المطبعي المحكّم، وجرّب مقاسات القطع، وشبكة الهوامش الذهبية، وتأثير التشكيل والحواشي السفلية.
            </p>
          </div>

          {/* Before / After Mode Switch */}
          <div
            role="tablist"
            aria-label="وضع معاينة التنضيد"
            className="inline-flex items-center gap-1 p-1.5 bg-slate-900 border border-slate-800 rounded-xl shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={layoutMode === 'typeset'}
              onClick={() => setLayoutMode('typeset')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                layoutMode === 'typeset'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              إخراج مهتدائي الاحترافي
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={layoutMode === 'raw'}
              onClick={() => setLayoutMode('raw')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                layoutMode === 'raw'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              مخطوط خام غير منضد
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Dark Pressroom Control Console */}
          <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <span className="block text-xs font-medium text-slate-400 mb-3">
                ١. مقاس القطع المعتمد
              </span>
              <div className="space-y-2">
                {TRIM_PRESETS.map((item) => {
                  const active = item.id === selectedPresetId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPresetId(item.id)}
                      className={`w-full text-right px-4 py-3 rounded-xl border transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#1D4ED8]/15 border-blue-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm">{item.name}</span>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {item.dimensionsMm}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{item.idealFor}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-800 space-y-3">
              <span className="block text-xs font-medium text-slate-400 mb-2">
                ٢. أدوات الفحص والشبكة
              </span>

              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                disabled={layoutMode === 'raw'}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  showGrid && layoutMode === 'typeset'
                    ? 'bg-white text-[#0B0F17] border-white'
                    : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Grid className="w-4 h-4" />
                  <span>إظهار شبكة الهوامش الذهبية</span>
                </span>
                <span className="text-xs opacity-80">
                  {showGrid && layoutMode === 'typeset' ? 'مفعّل' : 'مخفي'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowDiacritics((prev) => !prev)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  showDiacritics
                    ? 'bg-white text-[#0B0F17] border-white'
                    : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4" />
                  <span>التشكيل والحواشي السفلية</span>
                </span>
                <span className="text-xs opacity-80">{showDiacritics ? 'ظاهر' : 'نص مجرد'}</span>
              </button>

              <div className="pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                  <Type className="w-3.5 h-3.5" />
                  <span>خط المتن التجريبي</span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setBodyFont('serif')}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      bodyFont === 'serif'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    نوتو نسخ الكلاسيكي
                  </button>
                  <button
                    type="button"
                    onClick={() => setBodyFont('sans')}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      bodyFont === 'sans'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ريدكس برو الحديث
                  </button>
                </div>
              </div>
            </div>

            {/* Real Millimeter Measurements */}
            <div className="pt-5 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                <span>المواصفات الهندسية للصفحة</span>
                <Columns2 className="w-3.5 h-3.5" />
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                  <dt className="text-slate-400">الهامش الداخلي</dt>
                  <dd className="font-mono font-medium text-white mt-0.5">
                    {layoutMode === 'raw' ? '12 mm (ضيق)' : `${preset.margins.inner} mm`}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                  <dt className="text-slate-400">الهامش الخارجي</dt>
                  <dd className="font-mono font-medium text-white mt-0.5">
                    {layoutMode === 'raw' ? '12 mm (متساوٍ)' : `${preset.margins.outer} mm`}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                  <dt className="text-slate-400">العلوي / السفلي</dt>
                  <dd className="font-mono font-medium text-white mt-0.5">
                    {layoutMode === 'raw'
                      ? '12 / 12 mm'
                      : `${preset.margins.top} / ${preset.margins.bottom} mm`}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                  <dt className="text-slate-400">نسبة المتن للبياض</dt>
                  <dd className="font-mono font-medium text-white mt-0.5">
                    {layoutMode === 'raw' ? '86% (مزدحم)' : `${preset.textRatio} · ${preset.wordsPerPage}`}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Live Open Spread Canvas */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center bg-slate-900/50 border border-slate-800 rounded-2xl p-5 sm:p-8 lg:p-10 min-h-[550px]">
            <div className="w-full flex items-center justify-between text-xs text-slate-400 mb-5 tabular-nums">
              <span>
                {layoutMode === 'raw'
                  ? 'معاينة مخطوط خام (بدون ضبط شبكة أو هوامش)'
                  : `معاينة صفحة متقابلة · ${preset.name}`}
              </span>
              <span className="font-mono text-slate-300">
                Line-height: {layoutMode === 'raw' ? '1.25' : preset.lineHeight}
              </span>
            </div>

            {layoutMode === 'raw' ? (
              <div className="w-full max-w-2xl mx-auto bg-white text-slate-900 rounded-md p-4 shadow-2xl border border-slate-300 min-h-[400px] flex flex-col justify-between">
                <div className="space-y-2 text-[13px] leading-[1.3]">
                  <p className="font-bold text-base underline mb-1">
                    الفصل الثاني: ميزان البياض والسطر في النشر العربي
                  </p>
                  <p>
                    إن راحة القارئ لا تتحقق بصغر الحرف وازدحام السطور، بل باتزان الهوامش التي تمنح العين مجالاً للتنفس وتحافظ على جمال المتن عند التجليد والفتح. ويعد ضبط المسافات البينية بين الحروف الموصولة وعلامات الشكل من أدق مراحل الصف المطبعي التي تفصل بين العمل الهاوي والإخراج المحترف، كما تتطلب الكتب العلمية توحيد أنماط العناوين الفرعية وترقيم الحواشي آلياً بما يضمن انسيابية القراءة.
                  </p>
                  <p>
                    ملاحظة: في الملفات غير المنضدة تتساوى الهوامش بشكل خانق، وتلتصق السطور ببعضها مع غياب الرأس الجاري وتوازن الأسطر في نهاية الصفحة، مما يسبب إجهاداً سريعاً للعين أثناء القراءة الطويلة، ويؤدي إلى ضياع جزء من النص داخل منطقة التجليد (الكعب).
                  </p>
                </div>
                <div className="text-[11px] text-slate-500 border-t border-slate-300 pt-1">
                  1 - حاشية غير منسقة تفتقر للفصل الشبكي والضبط المطبعي.
                </div>
              </div>
            ) : (
              <div
                className={`w-full ${spreadWidthClass} mx-auto grid grid-cols-1 sm:grid-cols-2 bg-[#FCFBF7] text-slate-900 rounded-lg shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] border border-slate-300 overflow-hidden transition-all duration-300`}
              >
                {/* Right Page */}
                <div
                  className={`relative p-6 sm:p-8 border-b sm:border-b-0 sm:border-l border-slate-200 flex flex-col justify-between min-h-[390px] ${
                    bodyFont === 'serif' ? 'font-serif' : 'font-sans'
                  }`}
                >
                  {showGrid && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-4 sm:inset-5 border border-dashed border-[#1D4ED8]/50"
                    >
                      <span className="absolute -top-2.5 right-2 bg-[#FCFBF7] px-1 text-[9px] font-mono text-[#1D4ED8]">
                        {preset.margins.top}mm
                      </span>
                      <span className="absolute top-1/2 -left-3 -translate-y-1/2 -rotate-90 bg-[#FCFBF7] px-1 text-[9px] font-mono text-[#1D4ED8]">
                        Gutter {preset.margins.inner}mm
                      </span>
                    </div>
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 border-b border-slate-200/70 mb-6">
                      <span>الباب الأول · في هندسة الكتاب</span>
                      <span className="tabular-nums">١٤</span>
                    </div>

                    <p className="text-xs text-[#1D4ED8] font-medium mb-2">الفصل الثاني</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B0F17] mb-4 leading-snug">
                      ميزان البياض والسطر في النشر العربي
                    </h3>

                    <p className="text-xs sm:text-[13px] text-slate-700 leading-[1.85] text-justify">
                      {showDiacritics
                        ? 'إِنَّ رَاحَةَ القَارِئِ لَا تَتَحَقَّقُ بِصِغَرِ الحَرْفِ وَازْدِحَامِ السُّطُورِ، بَلْ بِاتِّزَانِ الهَوَامِشِ الَّتِي تَمْنَحُ العَيْنَ مَجَالًا لِلتَّنَفُّسِ، وَتُحَافِظُ عَلَى جَمَالِ المَتْنِ عِنْدَ التَّجْلِيدِ وَالفَتْحِ.'
                        : 'إن راحة القارئ لا تتحقق بصغر الحرف وازدحام السطور، بل باتزان الهوامش التي تمنح العين مجالاً للتنفس، وتحافظ على جمال المتن عند التجليد والفتح.'}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 pt-3 border-t border-slate-200/80 text-[10px] text-slate-500">
                    {showDiacritics
                      ? '(١) يُراعى في القطع الوسط ألا يقل الهامش الداخلي عن عشرين مليمتراً.'
                      : 'معيار الضبط الشبكي · منصة مهتدائي'}
                  </div>
                </div>

                {/* Left Page */}
                <div
                  className={`relative p-6 sm:p-8 flex flex-col justify-between min-h-[390px] bg-gradient-to-r from-[#FCFBF7] via-[#FCFBF7] to-slate-100/50 ${
                    bodyFont === 'serif' ? 'font-serif' : 'font-sans'
                  }`}
                >
                  {showGrid && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-4 sm:inset-5 border border-dashed border-rose-500/45"
                    >
                      <span className="absolute -bottom-2.5 left-2 bg-[#FCFBF7] px-1 text-[9px] font-mono text-rose-600">
                        Bottom {preset.margins.bottom}mm
                      </span>
                    </div>
                  )}

                  <div className="relative z-10 space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 border-b border-slate-200/70 mb-5">
                      <span className="tabular-nums">١٥</span>
                      <span>فن التنضيد والإخراج</span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-700 leading-[1.85] text-justify">
                      {showDiacritics
                        ? 'وَيُعَدُّ ضَبْطُ المَسَافَاتِ البَيْنِيَّةِ بَيْنَ الحُرُوفِ المَوْصُولَةِ وَعَلَامَاتِ الشَّكْلِ، لَا سِيَّمَا الشَّدَّةِ وَالكَسْرَةِ، مِنْ أَدَقِّ مَرَاحِلِ الصَّفِّ المَطْبَعِيِّ الَّتِي تَفْصِلُ بَيْنَ العَمَلِ الهَاوِي وَالإِخْرَاجِ المُحْتَرِفِ.'
                        : 'ويُعد ضبط المسافات البينية بين الحروف الموصولة وعلامات الشكل، لا سيما الشدة والكسرة، من أدق مراحل الصف المطبعي التي تفصل بين العمل الهاوي والإخراج المحترف.'}
                    </p>

                    <p className="text-xs sm:text-[13px] text-slate-700 leading-[1.85] text-justify">
                      {showDiacritics
                        ? 'كَمَا تَتَطَلَّبُ الكُتُبُ العِلْمِيَّةُ تَوْحِيدَ أَنْمَاطِ العَنَاوِينِ الفَرْعِيَّةِ، وَتَرْقِيمَ الحَوَاشِي آليًّا بِمَا يَضْمَنُ انْسِيَابِيَّةَ القِرَاءَةِ دُونَ انْقِطَاعٍ بَصَرِيٍّ.'
                        : 'كما تتطلب الكتب العلمية توحيد أنماط العناوين الفرعية، وترقيم الحواشي آلياً بما يضمن انسيابية القراءة دون انقطاع بصري.'}
                    </p>
                  </div>

                  {showDiacritics && (
                    <div className="relative z-10 mt-6 pt-3 border-t border-slate-300/80 space-y-1 text-[10px] text-slate-600 leading-relaxed">
                      <p>(١) انظر: أصول التيبوغرافيا العربية الحديثة، دار الفكر المطبعي، ص ٨٤.</p>
                      <p>(٢) يتوافق هذا التخطيط مع مواصفات PDF/X-4 للطباعة الأوفست.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
