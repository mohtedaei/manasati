'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  DatabaseZap,
  BookOpen,
  Star,
} from 'lucide-react';
import {
  IMAGE_KEY_MAP,
  IMAGE_KEY_OPTIONS,
  type PortfolioImageKey,
  type PortfolioProjectDoc,
  savePortfolioProjectAdmin,
  deletePortfolioProjectAdmin,
} from '@/lib/mohtedaei-store';
import type { ProjectCategory } from '@/lib/mohtedaei-data';

interface PortfolioTabProps {
  projects: PortfolioProjectDoc[];
  onRefresh: () => Promise<void>;
  onSeedDefaults: () => Promise<void>;
  seeding: boolean;
}

const CATEGORY_OPTIONS: { id: Exclude<ProjectCategory, 'all'>; label: string }[] = [
  { id: 'heritage', label: 'التراث والتحقيق' },
  { id: 'novel', label: 'الروايات والأدب' },
  { id: 'academic', label: 'الكتب العلمية والأكاديمية' },
  { id: 'identity', label: 'أغلفة وهويات نشر' },
];

function emptyProjectForm(
  nextOrderIndex: number
): Omit<PortfolioProjectDoc, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    title: '',
    category: 'heritage',
    categoryLabel: 'التراث والتحقيق',
    publisher: '',
    year: '٢٠٢٦',
    trimSize: '١٧ × ٢٤ سم',
    pages: '٣٢٠ صفحة',
    fontUsed: 'اللوتس + أميري',
    paperStock: 'شامواه ٨٠ جم',
    binding: 'تجليد فني مخيط',
    summary: '',
    margins: {
      inner: '٢٤ مم',
      outer: '١٨ مم',
      top: '٢٠ مم',
      bottom: '٢٥ مم',
    },
    imageKey: 'heritage',
    specimenLines: null,
    featured: false,
    isPublished: true,
    orderIndex: nextOrderIndex,
  };
}

export default function PortfolioTab({
  projects,
  onRefresh,
  onSeedDefaults,
  seeding,
}: PortfolioTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState(() => emptyProjectForm(projects.length + 1));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    const slug = `proj_${Date.now()}`;
    setEditingId(slug);
    setIsNew(true);
    setForm(emptyProjectForm(projects.length + 1));
    setFormError('');
  };

  const openEdit = (proj: PortfolioProjectDoc) => {
    setEditingId(proj.id);
    setIsNew(false);
    setForm({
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
      margins: { ...proj.margins },
      imageKey: proj.imageKey,
      specimenLines: proj.specimenLines ? { ...proj.specimenLines } : null,
      featured: proj.featured,
      isPublished: proj.isPublished,
      orderIndex: proj.orderIndex,
    });
    setFormError('');
  };

  const handleCategoryChange = (cat: Exclude<ProjectCategory, 'all'>) => {
    const matched = CATEGORY_OPTIONS.find((c) => c.id === cat);
    setForm((prev) => ({
      ...prev,
      category: cat,
      categoryLabel: matched ? matched.label : prev.categoryLabel,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setFormError('');

    if (form.title.trim().length < 2 || form.publisher.trim().length < 2) {
      setFormError('يرجى إدخال عنوان المشروع واسم دار النشر.');
      return;
    }
    if (form.summary.trim().length < 10) {
      setFormError('يرجى كتابة ملخص وصف العمل (١٠ أحرف على الأقل).');
      return;
    }

    setSaving(true);
    try {
      await savePortfolioProjectAdmin(editingId, form, isNew);
      await onRefresh();
      setEditingId(null);
    } catch {
      setFormError('تعذر حفظ العمل، تأكد من صحة الحقول المطلوبة.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deletePortfolioProjectAdmin(id);
    setConfirmDeleteId(null);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B0F17]">
            إدارة معرض الأعمال والنماذج
          </h2>
          <p className="text-sm text-slate-500">
            أي تعديل أو نشر هنا ينعكس مباشرة على قسم «أعمال مختارة» في الواجهة الأمامية.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة نموذج جديد</span>
        </button>
      </div>

      {projects.length === 0 && (
        <div className="bg-white border border-slate-300/80 rounded-2xl p-8 text-center space-y-4">
          <BookOpen className="w-9 h-9 text-[#1D4ED8] mx-auto" />
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#0B0F17]">
              معرض قاعدة البيانات فارغ حالياً
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              يعرض الموقع العام حالياً النماذج الافتراضية المدمجة. اضغط على الزر أدناه لنسخ الأعمال والخدمات والأسعار الافتراضية إلى قاعدة البيانات والبدء بتحريرها مباشرة.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeedDefaults}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B0F17] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            {seeding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <DatabaseZap className="w-4 h-4" />
            )}
            <span>مزامنة البيانات الافتراضية للموقع الآن</span>
          </button>
        </div>
      )}

      {projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((proj) => {
            const imgSrc =
              proj.imageKey !== 'none' ? IMAGE_KEY_MAP[proj.imageKey] : null;
            return (
              <div
                key={proj.id}
                className="bg-white border border-slate-300/80 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-[#ECEAE2] border-b border-slate-200 overflow-hidden">
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    ) : (
                      <div className="p-5 h-full flex flex-col justify-center">
                        <span className="text-[11px] font-mono text-slate-500 mb-1">
                          نموذج طباعي نصي (Specimen)
                        </span>
                        <p className="font-display text-base font-bold text-[#0B0F17] line-clamp-2">
                          {proj.specimenLines?.title || proj.title}
                        </p>
                      </div>
                    )}

                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                          proj.isPublished
                            ? 'bg-white/95 text-emerald-800 border-emerald-200'
                            : 'bg-white/95 text-slate-600 border-slate-300'
                        }`}
                      >
                        {proj.isPublished ? 'منشور' : 'مسودة'}
                      </span>
                      {proj.featured && (
                        <span className="px-2 py-1 rounded-md text-[11px] font-semibold bg-[#0B0F17]/90 text-amber-300 inline-flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          <span>مميز</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="font-semibold text-[#1D4ED8]">
                        {proj.categoryLabel}
                      </span>
                      <span>ترتيب #{proj.orderIndex}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0B0F17] line-clamp-2">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {proj.summary}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#F5F4F0] border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-500 truncate max-w-[55%]">
                    {proj.publisher}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(proj)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B0F17] bg-white border border-slate-300 rounded-lg hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>
                    {confirmDeleteId === proj.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(proj.id)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded-lg cursor-pointer"
                      >
                        تأكيد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        aria-label={`حذف ${proj.title}`}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingId && (
        <div
          onClick={() => setEditingId(null)}
          className="fixed inset-0 z-50 bg-[#0B0F17]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white border border-slate-300 rounded-2xl overflow-hidden shadow-2xl my-auto"
          >
            <div className="px-6 py-4 bg-[#F5F4F0] border-b border-slate-300/80 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B0F17]">
                {isNew ? 'إضافة نموذج كتاب جديد' : 'تعديل بيانات النموذج'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="w-9 h-9 rounded-lg text-slate-500 hover:text-[#0B0F17] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    عنوان المشروع
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    التصنيف
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value as Exclude<ProjectCategory, 'all'>)
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    دار النشر / الجهة
                  </label>
                  <input
                    type="text"
                    required
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    سنة الإصدار
                  </label>
                  <input
                    type="text"
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    مقاس القطع
                  </label>
                  <input
                    type="text"
                    required
                    value={form.trimSize}
                    onChange={(e) => setForm({ ...form, trimSize: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    عدد الصفحات / الحجم
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pages}
                    onChange={(e) => setForm({ ...form, pages: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    الخطوط المستخدمة
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fontUsed}
                    onChange={(e) => setForm({ ...form, fontUsed: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    نوع الورق
                  </label>
                  <input
                    type="text"
                    required
                    value={form.paperStock}
                    onChange={(e) => setForm({ ...form, paperStock: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    نوع التجليد
                  </label>
                  <input
                    type="text"
                    required
                    value={form.binding}
                    onChange={(e) => setForm({ ...form, binding: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    صورة العرض
                  </label>
                  <select
                    value={form.imageKey}
                    onChange={(e) => {
                      const nextKey = e.target.value as PortfolioImageKey;
                      setForm((prev) => ({
                        ...prev,
                        imageKey: nextKey,
                        specimenLines:
                          nextKey === 'none'
                            ? prev.specimenLines || {
                                chapter: 'الفصل الأول',
                                title: prev.title || 'نموذج تنضيد',
                                excerpt: 'نص عربي مشكول يوضح اتزان الكتلة النصية.',
                                footnote: '(١) مرجع توثيقي.',
                              }
                            : prev.specimenLines,
                      }));
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {IMAGE_KEY_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    الترتيب في المعرض
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={form.orderIndex}
                    onChange={(e) =>
                      setForm({ ...form, orderIndex: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  الوصف التحليلي للإخراج
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
                {(['inner', 'outer', 'top', 'bottom'] as const).map((edge) => {
                  const labels = {
                    inner: 'الهامش الداخلي',
                    outer: 'الهامش الخارجي',
                    top: 'الهامش العلوي',
                    bottom: 'الهامش السفلي',
                  };
                  return (
                    <div key={edge}>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        {labels[edge]}
                      </label>
                      <input
                        type="text"
                        required
                        value={form.margins[edge]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            margins: { ...form.margins, [edge]: e.target.value },
                          })
                        }
                        className="w-full px-3 py-1.5 text-xs bg-[#F5F4F0] border border-slate-300 rounded-lg"
                      />
                    </div>
                  );
                })}
              </div>

              {form.imageKey === 'none' && form.specimenLines && (
                <div className="p-4 rounded-xl bg-[#F5F4F0] border border-slate-200 space-y-3">
                  <span className="block text-xs font-semibold text-[#0B0F17]">
                    بيانات البطاقة النصية (Specimen)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="ترويسة الفصل"
                      value={form.specimenLines.chapter}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          specimenLines: { ...form.specimenLines!, chapter: e.target.value },
                        })
                      }
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="عنوان النموذج"
                      value={form.specimenLines.title}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          specimenLines: { ...form.specimenLines!, title: e.target.value },
                        })
                      }
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="النص التطبيقي"
                    value={form.specimenLines.excerpt}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        specimenLines: { ...form.specimenLines!, excerpt: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="الحاشية السفلية"
                    value={form.specimenLines.footnote}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        specimenLines: { ...form.specimenLines!, footnote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>نشر في الموقع العام</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>بطاقة مميزة (بعرض عمودين)</span>
                </label>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {formError}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F5F4F0] border-t border-slate-300/80 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:text-[#0B0F17] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>حفظ النموذج</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
