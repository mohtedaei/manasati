import type { Metadata } from 'next';
import { Amiri, IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'مهتدائي — منصة تصميم وتنضيد الكتب',
  description:
    'منصة مهتدائي المتخصصة في تنضيد الكتب العربية واللاتينية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
  openGraph: {
    title: 'مهتدائي — منصة تصميم وتنضيد الكتب',
    description:
      'منصة مهتدائي المتخصصة في تنضيد الكتب العربية واللاتينية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
    type: 'website',
    locale: 'ar_AR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'مهتدائي — منصة تصميم وتنضيد الكتب',
    description:
      'منصة مهتدائي المتخصصة في تنضيد الكتب العربية واللاتينية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${amiri.variable} ${plexArabic.variable} ${plexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAFAF8] text-slate-900 font-sans antialiased"
      >
        {children}
      </body>
    </html>
  );
}
