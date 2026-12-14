'use client';

import type { StaticImageData } from 'next/image';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  writeBatch,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import heroSpreadImg from '@/src/assets/images/hero_arabic_book_spread_1796002532653.jpg';
import heritageImg from '@/src/assets/images/arabic_heritage_spread_1796558605224.jpg';
import novelCoverImg from '@/src/assets/images/arabic_novel_cover_1796558605773.jpg';
import scientificImg from '@/src/assets/images/arabic_scientific_spread_1796558607882.jpg';
import identityImg from '@/src/assets/images/arabic_publisher_series_1796558607878.jpg';
import {
  PORTFOLIO_PROJECTS,
  SERVICES,
  type PortfolioProject,
  type ProjectCategory,
  type ServiceItem,
} from './mohtedaei-data';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';

export type PortfolioImageKey = 'heritage' | 'novel' | 'academic' | 'identity' | 'hero' | 'none';

export const IMAGE_KEY_MAP: Record<Exclude<PortfolioImageKey, 'none'>, StaticImageData> = {
  heritage: heritageImg,
  novel: novelCoverImg,
  academic: scientificImg,
  identity: identityImg,
  hero: heroSpreadImg,
};

export const IMAGE_KEY_OPTIONS: { key: PortfolioImageKey; label: string }[] = [
  { key: 'heritage', label: 'نموذج التراث والحواشي' },
  { key: 'novel', label: 'غلاف رواية قماشي مذهب' },
  { key: 'academic', label: 'نموذج كتاب علمي أكاديمي' },
  { key: 'identity', label: 'هوية سلسلة إصدارات' },
  { key: 'hero', label: 'نموذج الصفحة المفتوحة الرئيسي' },
  { key: 'none', label: 'نموذج طباعي نصي (Specimen)' },
];

export type OrderStatus =
  | 'new'
  | 'reviewing'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'archived';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; toneClass: string }
> = {
  new: { label: 'جديد', toneClass: 'text-[#1D4ED8] bg-blue-50 border-blue-200' },
  reviewing: { label: 'قيد المراجعة', toneClass: 'text-amber-800 bg-amber-50 border-amber-200' },
  quoted: { label: 'تم إرسال العرض', toneClass: 'text-indigo-800 bg-indigo-50 border-indigo-200' },
  in_progress: { label: 'قيد التنضيد', toneClass: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  completed: { label: 'مكتمل', toneClass: 'text-slate-800 bg-slate-100 border-slate-300' },
  archived: { label: 'مؤرشف', toneClass: 'text-slate-500 bg-slate-50 border-slate-200' },
};

export interface QuoteOrderRecord {
  id: string;
  clientName: string;
  clientEmail: string;
  bookTitle: string;
  notes: string;
  bookType: Exclude<ProjectCategory, 'all'>;
  bookTypeLabel: string;
  pageCount: number;
  paperStockId: string;
  paperStockLabel: string;
  spineWidthMm: string;
  addons: string[];
  estimatedRange: string;
  estimatedDays: number;
  status: OrderStatus;
  adminNotes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PortfolioProjectDoc {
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
  imageKey: PortfolioImageKey;
  specimenLines?: {
    chapter: string;
    title: string;
    excerpt: string;
    footnote: string;
  } | null;
  featured: boolean;
  isPublished: boolean;
  orderIndex: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ServiceDoc extends ServiceItem {
  id: string;
  orderIndex: number;
  updatedAt?: Timestamp | null;
}

export interface BookTypeRate {
  id: Exclude<ProjectCategory, 'all'>;
  label: string;
  basePerPageUsd: number;
  baseDays: number;
}

export interface PaperStockSpec {
  id: string;
  label: string;
  sheetThicknessMm: number;
}

export interface AddonSpec {
  id: string;
  label: string;
  priceUsd: number;
  extraDays: number;
}

export interface PricingConfigDoc {
  bookTypes: BookTypeRate[];
  paperStocks: PaperStockSpec[];
  addons: AddonSpec[];
  updatedAt?: Timestamp | null;
}

export interface AdminUserDoc {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'editor';
  createdAt?: Timestamp | null;
}

export const DEFAULT_PRICING_CONFIG: PricingConfigDoc = {
  bookTypes: [
    { id: 'novel', label: 'رواية أو كتاب أدبي', basePerPageUsd: 1.1, baseDays: 6 },
    { id: 'heritage', label: 'كتاب تراثي أو محقّق بحواشٍ', basePerPageUsd: 1.75, baseDays: 10 },
    { id: 'academic', label: 'كتاب علمي أو رسالة جامعية (XeLaTeX)', basePerPageUsd: 2.1, baseDays: 12 },
    { id: 'identity', label: 'كتاب مصور أو هوية سلسلة إصدارات', basePerPageUsd: 2.4, baseDays: 14 },
  ],
  paperStocks: [
    { id: 'chamois80', label: 'شامواه ٨٠ جم', sheetThicknessMm: 0.105 },
    { id: 'offset90', label: 'أوفست ٩٠ جم', sheetThicknessMm: 0.115 },
    { id: 'matte115', label: 'مات ١١٥ جم', sheetThicknessMm: 0.135 },
  ],
  addons: [
    { id: 'cover', label: 'تصميم غلاف احترافي جاهز للطباعة', priceUsd: 120, extraDays: 3 },
    { id: 'epub', label: 'إصدار نسخة رقمية تفاعلية (EPUB 3 RTL)', priceUsd: 85, extraDays: 2 },
    { id: 'index', label: 'بناء الفهارس التحليلية (أعلام وموضوعات)', priceUsd: 70, extraDays: 2 },
  ],
};

const DEFAULT_PROJECT_IMAGE_KEY_BY_ID: Record<string, PortfolioImageKey> = {
  'heritage-monograph': 'heritage',
  'echoes-novel': 'novel',
  'scientific-monograph': 'academic',
  'publisher-identity': 'identity',
  'typographic-specimen': 'none',
};

export function mapPortfolioDocToUi(item: PortfolioProjectDoc): PortfolioProject {
  const image = item.imageKey === 'none' ? null : IMAGE_KEY_MAP[item.imageKey] || null;
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    categoryLabel: item.categoryLabel,
    publisher: item.publisher,
    year: item.year,
    trimSize: item.trimSize,
    pages: item.pages,
    fontUsed: item.fontUsed,
    paperStock: item.paperStock,
    binding: item.binding,
    summary: item.summary,
    margins: item.margins,
    image,
    featured: item.featured,
    specimenLines: item.specimenLines || undefined,
  };
}

// Public Reads
export async function fetchPublishedPortfolioProjects(): Promise<PortfolioProject[] | null> {
  const path = 'portfolioProjects';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const docs = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioProjectDoc, 'id'>),
    }));
    docs.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    return docs.map(mapPortfolioDocToUi);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicServices(): Promise<ServiceItem[] | null> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(20));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const docs = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ServiceDoc, 'id'>),
    }));
    docs.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    return docs.map(({ index, title, tools, description, deliverables }) => ({
      index,
      title,
      tools,
      description,
      deliverables,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicPricingConfig(): Promise<PricingConfigDoc | null> {
  const path = 'pricingConfig/default';
  try {
    const snap = await getDoc(doc(db, 'pricingConfig', 'default'));
    if (!snap.exists()) return null;
    return snap.data() as PricingConfigDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Public Quote Submission
export async function createQuoteOrderInFirestore(input: {
  clientName: string;
  clientEmail: string;
  bookTitle: string;
  notes: string;
  bookType: Exclude<ProjectCategory, 'all'>;
  bookTypeLabel: string;
  pageCount: number;
  paperStockId: string;
  paperStockLabel: string;
  spineWidthMm: string;
  addons: string[];
  estimatedRange: string;
  estimatedDays: number;
}): Promise<string> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `quoteOrders/${orderId}`;
  try {
    await setDoc(doc(db, 'quoteOrders', orderId), {
      clientName: input.clientName.trim().slice(0, 100),
      clientEmail: input.clientEmail.trim().slice(0, 150),
      bookTitle: input.bookTitle.trim().slice(0, 200),
      notes: input.notes.trim().slice(0, 2000),
      bookType: input.bookType,
      bookTypeLabel: input.bookTypeLabel.trim().slice(0, 100),
      pageCount: Math.min(2000, Math.max(40, Math.round(input.pageCount))),
      paperStockId: input.paperStockId.slice(0, 40),
      paperStockLabel: input.paperStockLabel.trim().slice(0, 80),
      spineWidthMm: input.spineWidthMm.trim().slice(0, 20),
      addons: input.addons.slice(0, 5).map((a) => a.trim().slice(0, 120)),
      estimatedRange: input.estimatedRange.trim().slice(0, 40),
      estimatedDays: Math.min(365, Math.max(1, Math.round(input.estimatedDays))),
      status: 'new',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Admin Reads & Writes
export async function fetchAllQuoteOrders(): Promise<QuoteOrderRecord[]> {
  const path = 'quoteOrders';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<QuoteOrderRecord, 'id'>),
    }));
    rows.sort((a, b) => {
      const aSec = a.createdAt?.seconds ?? 0;
      const bSec = b.createdAt?.seconds ?? 0;
      return bSec - aSec;
    });
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateQuoteOrderAdmin(
  orderId: string,
  updates: { status: OrderStatus; adminNotes: string }
): Promise<void> {
  const path = `quoteOrders/${orderId}`;
  try {
    await updateDoc(doc(db, 'quoteOrders', orderId), {
      status: updates.status,
      adminNotes: updates.adminNotes.slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteQuoteOrderAdmin(orderId: string): Promise<void> {
  const path = `quoteOrders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'quoteOrders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllPortfolioProjectsAdmin(): Promise<PortfolioProjectDoc[]> {
  const path = 'portfolioProjects';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioProjectDoc, 'id'>),
    }));
    rows.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePortfolioProjectAdmin(
  projectId: string,
  payload: Omit<PortfolioProjectDoc, 'id' | 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `portfolioProjects/${projectId}`;
  try {
    const cleanPayload: Record<string, unknown> = {
      title: payload.title.trim().slice(0, 160),
      category: payload.category,
      categoryLabel: payload.categoryLabel.trim().slice(0, 80),
      publisher: payload.publisher.trim().slice(0, 120),
      year: payload.year.trim().slice(0, 20),
      trimSize: payload.trimSize.trim().slice(0, 40),
      pages: payload.pages.trim().slice(0, 60),
      fontUsed: payload.fontUsed.trim().slice(0, 120),
      paperStock: payload.paperStock.trim().slice(0, 100),
      binding: payload.binding.trim().slice(0, 120),
      summary: payload.summary.trim().slice(0, 1000),
      margins: {
        inner: payload.margins.inner.trim().slice(0, 30),
        outer: payload.margins.outer.trim().slice(0, 30),
        top: payload.margins.top.trim().slice(0, 30),
        bottom: payload.margins.bottom.trim().slice(0, 30),
      },
      imageKey: payload.imageKey,
      specimenLines: payload.specimenLines
        ? {
            chapter: payload.specimenLines.chapter.trim().slice(0, 160),
            title: payload.specimenLines.title.trim().slice(0, 200),
            excerpt: payload.specimenLines.excerpt.trim().slice(0, 1000),
            footnote: payload.specimenLines.footnote.trim().slice(0, 300),
          }
        : null,
      featured: Boolean(payload.featured),
      isPublished: Boolean(payload.isPublished),
      orderIndex: Math.min(1000, Math.max(0, Math.round(payload.orderIndex))),
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(doc(db, 'portfolioProjects', projectId), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'portfolioProjects', projectId), cleanPayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePortfolioProjectAdmin(projectId: string): Promise<void> {
  const path = `portfolioProjects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'portfolioProjects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllServicesAdmin(): Promise<ServiceDoc[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ServiceDoc, 'id'>),
    }));
    rows.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveServiceAdmin(
  serviceId: string,
  payload: Omit<ServiceDoc, 'id' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    const clean = {
      index: payload.index.trim().slice(0, 10),
      title: payload.title.trim().slice(0, 120),
      tools: payload.tools.trim().slice(0, 120),
      description: payload.description.trim().slice(0, 800),
      deliverables: payload.deliverables
        .map((d) => d.trim().slice(0, 300))
        .filter(Boolean)
        .slice(0, 8),
      orderIndex: Math.min(100, Math.max(0, Math.round(payload.orderIndex))),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'services', serviceId), clean);
    } else {
      await updateDoc(doc(db, 'services', serviceId), clean);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteServiceAdmin(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePricingConfigAdmin(config: Omit<PricingConfigDoc, 'updatedAt'>): Promise<void> {
  const path = 'pricingConfig/default';
  try {
    await setDoc(doc(db, 'pricingConfig', 'default'), {
      bookTypes: config.bookTypes.slice(0, 10),
      paperStocks: config.paperStocks.slice(0, 10),
      addons: config.addons.slice(0, 15),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllAdmins(): Promise<AdminUserDoc[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      uid: d.id,
      ...(d.data() as Omit<AdminUserDoc, 'uid'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAdminUser(
  uid: string,
  payload: { email: string; displayName: string; role: 'owner' | 'editor' }
): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      email: payload.email.trim().slice(0, 150),
      displayName: payload.displayName.trim().slice(0, 100),
      role: payload.role,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAdminUser(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Explicit Admin-Triggered Initial Data Seed
export async function seedInitialSiteData(currentAdmin?: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<void> {
  const batch = writeBatch(db);

  PORTFOLIO_PROJECTS.forEach((proj, idx) => {
    const ref = doc(db, 'portfolioProjects', proj.id);
    batch.set(ref, {
      title: proj.title,
      category: proj.category,
      categoryLabel: proj.categoryLabel,
      publisher: proj.publisher,
      year: proj.year,
      trimSize: proj.trimSize,
      pages: proj.pages,
      fontUsed: proj.fontUsed,
      paperStock: proj.paperStock,
      binding: proj.binding,
      summary: proj.summary,
      margins: proj.margins,
      imageKey: DEFAULT_PROJECT_IMAGE_KEY_BY_ID[proj.id] || 'heritage',
      specimenLines: proj.specimenLines || null,
      featured: Boolean(proj.featured),
      isPublished: true,
      orderIndex: idx + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  SERVICES.forEach((srv, idx) => {
    const ref = doc(db, 'services', `service_${idx + 1}`);
    batch.set(ref, {
      index: srv.index,
      title: srv.title,
      tools: srv.tools,
      description: srv.description,
      deliverables: srv.deliverables,
      orderIndex: idx + 1,
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(doc(db, 'pricingConfig', 'default'), {
    bookTypes: DEFAULT_PRICING_CONFIG.bookTypes,
    paperStocks: DEFAULT_PRICING_CONFIG.paperStocks,
    addons: DEFAULT_PRICING_CONFIG.addons,
    updatedAt: serverTimestamp(),
  });

  if (currentAdmin?.uid && currentAdmin.email) {
    batch.set(doc(db, 'admins', currentAdmin.uid), {
      email: currentAdmin.email,
      displayName: currentAdmin.displayName || 'مدير المنصة',
      role: 'owner',
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch:seedInitialSiteData');
  }
}
