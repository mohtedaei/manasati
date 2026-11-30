'use client';

import { useState } from 'react';
import { Grid, BookOpen, Eye, Type } from 'lucide-react';
import { TRIM_PRESETS } from '@/lib/mohtedaei-data';

export default function TypesettingLab() {
  const [selectedPresetId, setSelectedPresetId] = useState<'large' | 'medium' | 'pocket'>('large');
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
    <section id="lab" className="py-16 lg:py-24 border-b border-slate-200/80 bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#1E3A8A] mb-2">
            معمل هندسة الصفحة العربية
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 text-balance mb-4">
            اختبر قياسات الكتاب وتوازن الهوامش قبل الطباعة
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            على غرار الاستوديوهات الطباعية المتقدمة، يمكنك معاينة بنية الصفحة المفتوحة في مهتدائي، وتجربة مقاسات القطع القياسية، وخطوط الشبكة الذهبية، وتأثير التشكيل والحواشي السفلية.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Control Panel */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <span className="block text-xs font-medium text-slate-500 mb-3">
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
                          ? 'bg-[#1E3A8A]/5 border-[#1E3A8A] text-slate-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm">{item.name}</span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {item.dimensionsMm}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{item.idealFor}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-3">
              <span className="block text-xs font-medium text-slate-500 mb-2">
                ٢. خيارات المعاينة والخط
              </span>

              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Grid className="w-4 h-4" />
                  <span>إظهار شبكة الهوامش الذهبية</span>
                </span>
                <span className="text-xs opacity-80">{showGrid ? 'مفعّل' : 'مخفي'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDiacritics((prev) => !prev)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  showDiacritics
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4" />
                  <span>التشكيل والحواشي السفلية</span>
                </span>
                <span className="text-xs opacity-80">{showDiacritics ? 'ظاهر' : 'نص مجرد'}</span>
              </button>

              <div className="pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <Type className="w-3.5 h-3.5" />
                  <span>خط المتن التجريبي</span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setBodyFont('serif')}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      bodyFont === 'serif'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    أميري الكلاسيكي
                  </button>
                  <button
                    type="button"
                    onClick={() => setBodyFont('sans')}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      bodyFont === 'sans'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    آي بي إم الحديث
                  </button>
                </div>
              </div>
            </div>

            {/* Real Millimeter Measurements */}
            <div className="pt-5 border-t border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                <span>المواصفات الدقيقة للصفحة</span>
                <Eye className="w-3.5 h-3.5" />
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <dt className="text-slate-500">الهامش الداخلي (الكعب)</dt>
                  <dd className="font-mono font-medium text-slate-900 mt-0.5">
                    {preset.margins.inner} mm
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <dt className="text-slate-500">الهامش الخارجي</dt>
                  <dd className="font-mono font-medium text-slate-900 mt-0.5">
                    {preset.margins.outer} mm
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <dt className="text-slate-500">العلوي / السفلي</dt>
                  <dd className="font-mono font-medium text-slate-900 mt-0.5">
                    {preset.margins.top} / {preset.margins.bottom} mm
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <dt className="text-slate-500">نسبة المتن للبياض</dt>
                  <dd className="font-mono font-medium text-slate-900 mt-0.5">
                    {preset.textRatio} · {preset.wordsPerPage}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Live Open Spread Canvas */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center bg-slate-100/80 border border-slate-200 rounded-2xl p-5 sm:p-8 lg:p-10 min-h-[540px]">
            <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-5 tabular-nums">
              <span>معاينة صفحة متقابلة · {preset.name}</span>
              <span className="font-mono">
                Line-height: {preset.lineHeight}
              </span>
            </div>

            {/* Book Open Spread (Right Page + Gutter + Left Page in RTL) */}
            <div
              className={`w-full ${spreadWidthClass} mx-auto grid grid-cols-1 sm:grid-cols-2 bg-[#FCFBF7] rounded-lg shadow-[0_20px_50px_-15px_rgba(15,23,42,0.18)] border border-slate-300 overflow-hidden transition-all duration-300`}
            >
              {/* Right Page (Chapter Opener in Arabic RTL Book) */}
              <div
                className={`relative p-6 sm:p-8 border-b sm:border-b-0 sm:border-l border-slate-200 flex flex-col justify-between min-h-[380px] ${
                  bodyFont === 'serif' ? 'font-serif' : 'font-sans'
                }`}
              >
                {/* Margin Guides Overlay */}
                {showGrid && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 sm:inset-5 border border-dashed border-[#1E3A8A]/45"
                  >
                    <span className="absolute -top-2.5 right-2 bg-[#FCFBF7] px-1 text-[9px] font-mono text-[#1E3A8A]">
                      {preset.margins.top}mm
                    </span>
                    <span className="absolute top-1/2 -left-3 -translate-y-1/2 -rotate-90 bg-[#FCFBF7] px-1 text-[9px] font-mono text-[#1E3A8A]">
                      Gutter {preset.margins.inner}mm
                    </span>
                  </div>
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 border-b border-slate-200/70 mb-6">
                    <span>الباب الأول · في هندسة الكتاب</span>
                    <span className="tabular-nums">١٤</span>
                  </div>

                  <p className="text-xs text-[#1E3A8A] font-medium mb-2">الفصل الثاني</p>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mb-4 leading-snug">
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

              {/* Left Page (Running Text + Footnotes) */}
              <div
                className={`relative p-6 sm:p-8 flex flex-col justify-between min-h-[380px] bg-gradient-to-r from-[#FCFBF7] via-[#FCFBF7] to-slate-100/50 ${
                  bodyFont === 'serif' ? 'font-serif' : 'font-sans'
                }`}
              >
                {showGrid && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 sm:inset-5 border border-dashed border-rose-500/40"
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
          </div>
        </div>
      </div>
    </section>
  );
}
