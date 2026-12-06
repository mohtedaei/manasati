'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#portfolio', label: 'أعمالنا' },
  { href: '#lab', label: 'معمل التنضيد' },
  { href: '#services', label: 'الخدمات' },
  { href: '#standards', label: 'المعايير' },
  { href: '#estimate', label: 'حاسبة الكعب والتكلفة' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F5F4F0]/95 backdrop-blur-md border-b border-slate-300/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Official Mohtadaei Logo */}
        <a
          href="#"
          aria-label="مهتدائي — الرئيسية"
          className="relative flex items-center justify-center h-14 w-[132px] overflow-hidden shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          <Image
            src="/assets/aistudio/_______1_836ee70a.png"
            alt="شعار منصة مهتدائي MOHTADAEI"
            width={1772}
            height={1772}
            priority
            referrerPolicy="no-referrer"
            className="w-[240px] h-[240px] max-w-none shrink-0 pointer-events-none select-none"
          />
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#0B0F17] hover:border-[#1D4ED8] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#estimate"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#0B0F17] rounded-lg hover:bg-[#1D4ED8] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            اطلب تنضيد كتابك
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-800 hover:bg-slate-200/70 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#F5F4F0] border-b border-slate-300 px-4 py-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-3 text-base font-medium text-slate-700 hover:text-[#0B0F17] hover:bg-slate-200/60 rounded-lg"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <a
              href="#estimate"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center px-4 py-3 text-sm font-medium text-white bg-[#0B0F17] rounded-lg hover:bg-[#1D4ED8] transition-colors"
            >
              اطلب تنضيد كتابك
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
