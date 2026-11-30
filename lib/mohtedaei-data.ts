import type { StaticImageData } from 'next/image';
import heroSpreadImg from '@/src/assets/images/hero_arabic_book_spread_1796002532653.jpg';
import heritageImg from '@/src/assets/images/portfolio_heritage_monograph_1796002533683.jpg';
import novelCoverImg from '@/src/assets/images/portfolio_modern_novel_cover_1796002533257.jpg';
import scientificImg from '@/src/assets/images/portfolio_scientific_edition_1796002534944.jpg';
import identityImg from '@/src/assets/images/portfolio_publisher_identity_1796002533688.jpg';

export type ProjectCategory = 'all' | 'heritage' | 'academic' | 'novel' | 'identity';

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  publisher: string;
  year: string;
  trimSize: string;
  pages: string;
  fontUsed: string;
  paperStock: string;
  binding: string;
  summary: string;
  margins: {
    inner: string;
    outer: string;
    top: string;
    bottom: string;
  };
  image: StaticImageData | null;
  featured?: boolean;
  specimenLines?: {
    chapter: string;
    title: string;
    excerpt: string;
    footnote: string;
  };
}

export const HERO_SPREAD_IMAGE = heroSpreadImg;

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'heritage-monograph',
    title: 'شرح النصوص التراثية وتنضيد الحواشي المزدوجة',
    category: 'heritage',
    categoryLabel: 'التراث والتحقيق',
    publisher: 'مؤسسة الرواق للتحقيق والنشر',
    year: '٢٠٢٦',
    trimSize: '١٧ × ٢٤ سم',
    pages: '٦٤٠ صفحة',
    fontUsed: 'اللوتس + أميري للتعليقات',
    paperStock: 'شامواه كريمي ٨٠ جم',
    binding: 'تجليد فني مخيط بالسلك',
    summary:
      'إخراج علمي محكّم يجمع بين المتن المشكول في النصف العلوي، وشبكة حواشٍ ثنائية المستوى تفصل بين فروق النسخ الخطية والتعليقات التوثيقية مع ضبط آلي لامتداد الصفحات.',
    margins: {
      inner: '٢٤ مم',
      outer: '١٨ مم',
      top: '٢٠ مم',
      bottom: '٢٦ مم',
    },
    image: heritageImg,
    featured: true,
  },
  {
    id: 'echoes-novel',
    title: 'أصداء الليل — غلاف قماشي مذهب وإخراج روائي',
    category: 'novel',
    categoryLabel: 'الروايات والأدب',
    publisher: 'منشورات السرد المعاصر',
    year: '٢٠٢٦',
    trimSize: '١٤ × ٢١ سم',
    pages: '٣١٢ صفحة',
    fontUsed: 'جيزة برو + أرابيك تايب',
    paperStock: 'أوفست عاجي ٩٠ جم',
    binding: 'غلاف كرتوني ملبس كتاناً وبصمة ذهبية',
    summary:
      'تصميم غلاف هندسي بلمسات طباعة حرارية (Foil Stamping) على كتان أزرق بروسياوي، متكامل مع تنضيد داخلي مريح للعين يراعي إيقاع الفقرات السردية وفواصل الفصول.',
    margins: {
      inner: '٢٠ مم',
      outer: '١٦ مم',
      top: '١٨ مم',
      bottom: '٢٢ مم',
    },
    image: novelCoverImg,
  },
  {
    id: 'scientific-monograph',
    title: 'البنى الجبرية والهندسية — كتاب أكاديمي ثنائي اللغة',
    category: 'academic',
    categoryLabel: 'الكتب العلمية والأكاديمية',
    publisher: 'المركز الجامعي للنشر العلمي',
    year: '٢٠٢٥',
    trimSize: '١٧ × ٢٤ سم',
    pages: '٤٨٨ صفحة',
    fontUsed: 'IBM Plex Arabic + Computer Modern',
    paperStock: 'مات أبيض ١٠٠ جم',
    binding: 'غلاف مقوى لاصق PUR',
    summary:
      'تنضيد متقدم عبر نظام XeLaTeX يدمج المعادلات الرياضية المعقدة، الرسوم المتجهة الدقيقة، والجداول المرجعية بانسجام تام بين الاتجاهين العربي واللاتيني.',
    margins: {
      inner: '٢٢ مم',
      outer: '١٧ مم',
      top: '١٩ مم',
      bottom: '٢٣ مم',
    },
    image: scientificImg,
  },
  {
    id: 'publisher-identity',
    title: 'الهوية الموحدة لسلسلة «أصول المعرفة»',
    category: 'identity',
    categoryLabel: 'أغلفة وهويات نشر',
    publisher: 'دار البيان للنشر والترجمة',
    year: '٢٠٢٦',
    trimSize: '١٥ × ٢٢ سم',
    pages: 'سلسلة من ٧ مجلدات',
    fontUsed: 'القلم الهندسي + أميري',
    paperStock: 'مونكن بيور ١٢٠ جم',
    binding: 'سلسلة مجلدات قماشية موحدة الكعب',
    summary:
      'بناء نظام بصري كامل لدار نشر يضم سبعة إصدارات متناسقة الكعب، لوحة ألوان أرشيفية هادئة، وفواصل قراءة مدمجة تحافظ على وحدة السلسلة على أرفف المكتبات.',
    margins: {
      inner: '٢١ مم',
      outer: '١٨ مم',
      top: '٢٠ مم',
      bottom: '٢٤ مم',
    },
    image: identityImg,
    featured: true,
  },
  {
    id: 'typographic-specimen',
    title: 'النموذج الشبكي المعتمد لضبط الهوامش والأبيات الشعرية',
    category: 'heritage',
    categoryLabel: 'التراث والتحقيق',
    publisher: 'مختبر مهتدائي للخطوط والقياسات',
    year: '٢٠٢٦',
    trimSize: '١٧ × ٢٤ سم',
    pages: 'نظام قياسي مرجعي',
    fontUsed: 'أميري الكلاسيكي',
    paperStock: 'مواصفات رقمية PDF/X-4',
    binding: 'قالب شبكة InDesign ME',
    summary:
      'نموذج عملي لصفحة ديوان شعري ونثر تحقيقي يوضح موازنة شطري البيت الشعري آلياً، وربط الأرقام المتسلسلة، وضبط المسافات البينية (Leading) لمنع تداخل علامات التشكيل.',
    margins: {
      inner: '٢٥ مم',
      outer: '٢٠ مم',
      top: '٢٢ مم',
      bottom: '٢٧ مم',
    },
    image: null,
    specimenLines: {
      chapter: 'الفصل الثالث · في ميزان الحرف والبياض',
      title: 'أصول النسبة الذهبية في إخراج الكتاب العربي',
      excerpt:
        'إنّ جمال الصفحة المطبوعة لا يبدأ من وفرة الزخرف، بل من اتزان الكتلة النصية داخل فضاء الورقة، بحيث يجد البصر مسلكاً هادئاً بين السطور دون إجهاد أو اضطراب.',
      footnote: '(١) يُنظر: قواعد الضبط المطبعي في دور النشر العربية، ص ٤٨.',
    },
  },
];

export interface ServiceItem {
  index: string;
  title: string;
  tools: string;
  description: string;
  deliverables: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    index: '٠١',
    title: 'تنضيد الكتب التراثية والأدبية',
    tools: 'Adobe InDesign ME · GREP Automation',
    description:
      'صفّ احترافي للمخطوطات والروايات والدواوين الشعرية مع ضبط دقيق لعلامات التشكيل، تفادي الأسطر اليتيمة والأرامل، وبناء الحواشي السفلية والفهارس العلمية.',
    deliverables: [
      'ضبط شبكة الهوامش الذهبية ونسبة الكتلة النصية',
      'تنسيق الأبيات الشعرية والشروح والحواشي المتعددة',
      'تسليم ملفات جاهزة للمطبعة بصيغة PDF/X-4 مع خطوط القص',
    ],
  },
  {
    index: '٠٢',
    title: 'إخراج الكتب العلمية والأكاديمية',
    tools: 'XeLaTeX · MathType · Vector Graphics',
    description:
      'إعداد الرسائل الجامعية والمراجع الهندسية والطبية التي تضم معادلات رياضية، جداول إحصائية، ومراجع ثنائية اللغة دون أي تشوه في المحاذاة أو الترقيم.',
    deliverables: [
      'بناء المعادلات والجداول بأسلوب أكاديمي موحد',
      'ربط المراجع والاقتباسات والفهارس الآلية للأعلام والمصطلحات',
      'توافق كامل بين النصوص العربية والمصطلحات الإنجليزية',
    ],
  },
  {
    index: '٠٣',
    title: 'تصميم الأغلفة وهويات دور النشر',
    tools: 'Custom Arabic Typography · Foil & Emboss Specs',
    description:
      'ابتكار أغلفة تعبّر عن روح الكتاب وتلفت القارئ في المكتبات والمنصات الرقمية، مع تجهيز كعب الكتاب والغلاف الخلفي بمواصفات الطباعة الخاصة.',
    deliverables: [
      'حساب عرض الكعب بدقة وفق عدد الصفحات ووزن الورق',
      'تجهيز طبقات البصمة الحرارية (Spot UV / Foil)',
      'توحيد الهوية البصرية لسلاسل الإصدارات المتعددة',
    ],
  },
  {
    index: '٠٤',
    title: 'الكتب الرقمية والتفاعلية (EPUB 3 RTL)',
    tools: 'Sigil · EPUBCheck · Responsive CSS',
    description:
      'تحويل الكتب الورقية إلى نسخ رقمية متجاوبة مع أجهزة القراءة اللوحية وتطبيقات الهواتف، مع الحفاظ على جمال الخط العربي وقابلية تكبير النص.',
    deliverables: [
      'برمجة هيكل الكتاب الرقمي بدعم أصيل لاتجاه اليمين لليسار',
      'تضمين الخطوط المرخصة وربط جدول المحتويات التفاعلي',
      'فحص شامل عبر معايير EPUBCheck العالمية',
    ],
  },
];

export interface TrimPreset {
  id: 'large' | 'medium' | 'pocket';
  name: string;
  dimensionsMm: string;
  idealFor: string;
  margins: {
    inner: number;
    outer: number;
    top: number;
    bottom: number;
  };
  textRatio: string;
  wordsPerPage: string;
  lineHeight: string;
}

export const TRIM_PRESETS: TrimPreset[] = [
  {
    id: 'large',
    name: 'القطع الكبير (١٧ × ٢٤ سم)',
    dimensionsMm: '170 × 240 mm',
    idealFor: 'الكتب العلمية، المراجع التراثية، والأبحاث المحكّمة',
    margins: { inner: 24, outer: 18, top: 20, bottom: 25 },
    textRatio: '63%',
    wordsPerPage: '340 كلمة',
    lineHeight: '1.75',
  },
  {
    id: 'medium',
    name: 'القطع الوسط (١٤ × ٢١ سم)',
    dimensionsMm: '140 × 210 mm',
    idealFor: 'الروايات، كتب الفكر والثقافة، والسير الذاتية',
    margins: { inner: 20, outer: 16, top: 18, bottom: 22 },
    textRatio: '66%',
    wordsPerPage: '260 كلمة',
    lineHeight: '1.7',
  },
  {
    id: 'pocket',
    name: 'قطع الجيب (١٢ × ١٨ سم)',
    dimensionsMm: '120 × 180 mm',
    idealFor: 'الدواوين الشعرية، المجموعات القصصية، والرسائل المختصرة',
    margins: { inner: 17, outer: 14, top: 15, bottom: 19 },
    textRatio: '68%',
    wordsPerPage: '195 كلمة',
    lineHeight: '1.65',
  },
];

export interface StudioStandard {
  title: string;
  origin: string;
  detail: string;
}

export const STUDIO_STANDARDS: StudioStandard[] = [
  {
    title: 'التركيز على الصفحة المفتوحة (Flat-Lay Spread)',
    origin: 'مستلهم من استوديوهات Typewolf وKlim',
    detail:
      'نعتمد في استعراض أعمالنا على إظهار الصفحات المتقابلة وتناسب الهوامش والحواشي الفعلية بدلاً من الاكتفاء بنماذج الأغلفة العائمة، لأن جودة الكتاب تُقاس براحة قارئه.',
  },
  {
    title: 'هندسة الشبكة والنسبة الذهبية',
    origin: 'معيار Adobe InDesign ME وLaTeX',
    detail:
      'تُحسب الهوامش الداخلية (موضع التجليد) بأكبر قدر لتعويض انحناء الورق، مع هامش سفلي أوسع لإبراز رقم الصفحة ومنح العين ارتكازاً بصرياً مريحاً.',
  },
  {
    title: 'الانضباط الطباعي والرقمي معاً',
    origin: 'جاهزية PDF/X-4 وEPUB 3 RTL',
    detail:
      'كل كتاب يخرج من منصة مهتدائي يُختبر وفق معايير المطابع التجارية من حيث الفصل اللوني (CMYK / Spot) ووضوح التشكيل، إلى جانب توافقه مع أجهزة القراءة الإلكترونية.',
  },
];
