import type { Metadata } from 'next';
import {
  Alexandria,
  Readex_Pro,
  Noto_Naskh_Arabic,
  IBM_Plex_Mono,
} from 'next/font/google';
import FirebaseProvider from '@/components/FirebaseProvider';
import './globals.css';

const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['600', '700'],
  variable: '--font-alexandria',
  display: 'swap',
});

const readexPro = Readex_Pro({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-readex',
  display: 'swap',
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-naskh',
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
    'منصة مهتدائي المتخصصة في تصميم وتنضيد الكتب العربية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
  openGraph: {
    title: 'مهتدائي — منصة تصميم وتنضيد الكتب',
    description:
      'منصة مهتدائي المتخصصة في تصميم وتنضيد الكتب العربية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
    type: 'website',
    locale: 'ar_AR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'مهتدائي — منصة تصميم وتنضيد الكتب',
    description:
      'منصة مهتدائي المتخصصة في تصميم وتنضيد الكتب العربية، تصميم الأغلفة، والإخراج الفني للطباعة والنشر الرقمي.',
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
      className={`${alexandria.variable} ${readexPro.variable} ${notoNaskh.variable} ${plexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F5F4F0] text-[#0B0F17] font-sans antialiased"
      >
        <FirebaseProvider>{children}</FirebaseProvider>
      </body>
    </html>
  );
}
