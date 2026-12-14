'use client';

import { useEffect, useState } from 'react';
import { SERVICES, STUDIO_STANDARDS, type ServiceItem } from '@/lib/mohtedaei-data';
import { fetchPublicServices } from '@/lib/mohtedaei-store';

export default function ServicesAndStandards() {
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);

  useEffect(() => {
    let active = true;
    fetchPublicServices()
      .then((liveServices) => {
        if (active && liveServices && liveServices.length > 0) {
          setServices(liveServices);
        }
      })
      .catch(() => {
        // Keep static defaults silently
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Editorial Numbered Services List */}
      <section id="services" className="py-16 lg:py-24 border-b border-slate-300/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#1D4ED8] mb-2">
                الخدمات التخصصية
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0F17] text-balance mb-4">
                من المخطوط الأولي إلى النسخة النهائية الجاهزة للطبع
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                كل مرحلة في مهتدائي تُنفذ وفق قائمة فحص مطبعية ولغوية صارمة تضمن خلو الكتاب من الأخطاء الشبكية أو الفراغات الشاذة.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {services.map((service) => (
                <div key={service.index} className="py-7 sm:py-8">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6">
                    <div className="sm:col-span-1 font-display text-2xl font-bold text-[#1D4ED8] tabular-nums">
                      {service.index}
                    </div>
                    <div className="sm:col-span-11">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B0F17]">
                          {service.title}
                        </h3>
                        <span className="font-mono text-xs text-slate-500">
                          {service.tools}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                        {service.description}
                      </p>

                      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 pt-2">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200/80 leading-relaxed"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Inspirations & Standards */}
      <section id="standards" className="py-16 lg:py-20 border-b border-slate-300/70 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#1D4ED8] mb-2">
              المعايير التصميمية المعتمدة
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0F17] text-balance">
              أفكار ومعايير مستلهمة من أرقى استوديوهات الكتب العالمية
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STUDIO_STANDARDS.map((standard) => (
              <article
                key={standard.title}
                className="bg-white border border-slate-300/80 rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono text-[#1D4ED8] mb-3">
                    {standard.origin}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#0B0F17] mb-3 leading-snug">
                    {standard.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {standard.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
