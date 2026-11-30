'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import PortfolioShowcase from '@/components/PortfolioShowcase';
import TypesettingLab from '@/components/TypesettingLab';
import ServicesAndStandards from '@/components/ServicesAndStandards';
import QuoteEstimatorSection from '@/components/QuoteEstimatorSection';
import Footer from '@/components/Footer';
import type { ProjectCategory } from '@/lib/mohtedaei-data';

export default function MohtedaeiHome() {
  const [bookType, setBookType] = useState<Exclude<ProjectCategory, 'all'>>('novel');
  const [notes, setNotes] = useState<string>('');

  const handleSelectProjectStyle = (
    category: Exclude<ProjectCategory, 'all'>,
    title: string
  ) => {
    setBookType(category);
    setNotes(`أرغب بإخراج مشابه لنموذج: ${title}`);
    const estimateEl = document.getElementById('estimate');
    if (estimateEl) {
      estimateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-slate-900">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PortfolioShowcase onSelectProjectStyle={handleSelectProjectStyle} />
        <TypesettingLab />
        <ServicesAndStandards />
        <QuoteEstimatorSection
          bookType={bookType}
          onBookTypeChange={setBookType}
          notes={notes}
          onNotesChange={setNotes}
        />
      </main>
      <Footer />
    </div>
  );
}
