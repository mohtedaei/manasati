'use client';

import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  DatabaseZap,
  Layers,
} from 'lucide-react';
import {
  type ServiceDoc,
  saveServiceAdmin,
  deleteServiceAdmin,
} from '@/lib/mohtedaei-store';

interface ServicesTabProps {
  services: ServiceDoc[];
  onRefresh: () => Promise<void>;
  onSeedDefaults: () => Promise<void>;
  seeding: boolean;
}

export default function ServicesTab({
  services,
  onRefresh,
  onSeedDefaults,
  seeding,
}: ServicesTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [indexStr, setIndexStr] = useState('٠٥');
  const [title, setTitle] = useState('');
  const [tools, setTools] = useState('');
  const [description, setDescription] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [orderIndex, setOrderIndex] = useState(1);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const openNew = () => {
    setEditingId(`service_${Date.now()}`);
    setIsNew(true);
    setIndexStr(`٠${services.length + 1}`);
    setTitle('');
    setTools('Adobe InDesign ME · PDF/X-4');
    setDescription('');
    setDeliverablesText('');
    setOrderIndex(services.length + 1);
    setErrorMsg('');
  };

  const openEdit = (srv: ServiceDoc) => {
    setEditingId(srv.id);
    setIsNew(false);
    setIndexStr(srv.index);
    setTitle(srv.title);
    setTools(srv.tools);
    setDescription(srv.description);
    setDeliverablesText(srv.deliverables.join('\n'));
    setOrderIndex(srv.orderIndex);
    setErrorMsg('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setErrorMsg('');
    const deliverables = deliverablesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (title.trim().length < 2 || description.trim().length < 10 || deliverables.length === 0) {
      setErrorMsg('يرجى كتابة العنوان، الوصف (١٠ أحرف فأكثر)، ومخرَج واحد على الأقل.');
      return;
    }

    setSaving(true);
    try {
      await saveServiceAdmin(
        editingId,
        {
          index: indexStr,
          title,
          tools,
          description,
          deliverables,
          orderIndex,
        },
        isNew
      );
      await onRefresh();
      setEditingId(null);
    } catch {
      setErrorMsg('تعذر حفظ الخدمة، يرجى التحقق من المدخلات.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteServiceAdmin(id);
    setConfirmDeleteId(null);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B0F17]">
            الخدمات التخصصية ومخرجاتها
          </h2>
          <p className="text-sm text-slate-500">
            تظهر هذه القائمة المرقمة في قسم «الخدمات التخصصية» على الصفحة الرئيسية.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة خدمة</span>
        </button>
      </div>

      {services.length === 0 ? (
        <div className="bg-white border border-slate-300/80 rounded-2xl p-8 text-center space-y-4">
          <Layers className="w-9 h-9 text-[#1D4ED8] mx-auto" />
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#0B0F17]">
              لم تتم مزامنة الخدمات إلى قاعدة البيانات بعد
            </h3>
            <p className="text-sm text-slate-600">
              اضغط لمزامنة الخدمات الافتراضية الأربع لتتمكن من تحرير نصوصها وأدواتها ومخرجاتها.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeedDefaults}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B0F17] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
          >
            {seeding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <DatabaseZap className="w-4 h-4" />
            )}
            <span>مزامنة البيانات الافتراضية الآن</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((srv) => (
            <div
              key={srv.id}
              className="bg-white border border-slate-300/80 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="font-display text-2xl font-bold text-[#1D4ED8] tabular-nums">
                    {srv.index}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B0F17]">
                      {srv.title}
                    </h3>
                    <span className="font-mono text-xs text-slate-500">{srv.tools}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(srv)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0B0F17] bg-[#F5F4F0] border border-slate-300 rounded-lg hover:border-[#1D4ED8] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تحرير</span>
                  </button>
                  {confirmDeleteId === srv.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(srv.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 rounded-lg cursor-pointer"
                    >
                      تأكيد الحذف
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(srv.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      aria-label={`حذف ${srv.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{srv.description}</p>

              <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-slate-700">
                {srv.deliverables.map((deliv, i) => (
                  <li
                    key={`${srv.id}-${i}`}
                    className="p-3 rounded-xl bg-[#F5F4F0] border border-slate-200"
                  >
                    {deliv}
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
            className="w-full max-w-xl bg-white border border-slate-300 rounded-2xl overflow-hidden shadow-2xl my-auto"
          >
            <div className="px-6 py-4 bg-[#F5F4F0] border-b border-slate-300/80 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B0F17]">
                {isNew ? 'إضافة خدمة جديدة' : 'تعديل الخدمة'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="w-9 h-9 rounded-lg text-slate-500 hover:text-[#0B0F17] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    الرقم الظاهر
                  </label>
                  <input
                    type="text"
                    required
                    value={indexStr}
                    onChange={(e) => setIndexStr(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    الترتيب الرقمي
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={orderIndex}
                    onChange={(e) => setOrderIndex(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  عنوان الخدمة
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  الأدوات والتقنيات
                </label>
                <input
                  type="text"
                  required
                  value={tools}
                  onChange={(e) => setTools(e.target.value)}
                  dir="ltr"
                  className="w-full px-3.5 py-2 text-sm font-mono text-left bg-[#F5F4F0] border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  وصف الخدمة
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  المخرجات (سطر لكل مخرَج، بحد أقصى ٨)
                </label>
                <textarea
                  rows={4}
                  required
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  placeholder="سطر واحد لكل بند تسليم..."
                  className="w-full px-3.5 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {errorMsg}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F5F4F0] border-t border-slate-300/80 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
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
                <span>حفظ الخدمة</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
