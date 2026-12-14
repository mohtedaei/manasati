'use client';

import { useState } from 'react';
import { Save, Loader2, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import {
  DEFAULT_PRICING_CONFIG,
  type PricingConfigDoc,
  savePricingConfigAdmin,
} from '@/lib/mohtedaei-store';

interface PricingTabProps {
  pricing: PricingConfigDoc | null;
  onRefresh: () => Promise<void>;
}

export default function PricingTab({ pricing, onRefresh }: PricingTabProps) {
  const [draft, setDraft] = useState<PricingConfigDoc>(
    pricing || DEFAULT_PRICING_CONFIG
  );
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    setErrorMsg('');
    try {
      await savePricingConfigAdmin({
        bookTypes: draft.bookTypes,
        paperStocks: draft.paperStocks,
        addons: draft.addons,
      });
      await onRefresh();
      setSavedOk(true);
    } catch {
      setErrorMsg('تعذر حفظ إعدادات التسعير. تأكد من عدم ترك حقول فارغة.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B0F17]">
            إعدادات الحاسبة والأسعار ومواصفات الورق
          </h2>
          <p className="text-sm text-slate-500">
            تتحكم هذه القيم مباشرة في حساب التكلفة التقديرية وعرض الكعب على الصفحة الرئيسية.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>حفظ إعدادات الحاسبة</span>
        </button>
      </div>

      {savedOk && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>تم تحديث تسعير الحاسبة بنجاح وسينعكس فوراً في الموقع العام.</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="bg-white border border-slate-300/80 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B0F17]">
          ١. أنواع الإصدارات وسعر الصفحة (بالدولار)
        </h3>
        <div className="space-y-3">
          {draft.bookTypes.map((bt, idx) => (
            <div
              key={bt.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 items-center"
            >
              <div className="sm:col-span-6">
                <label className="block text-[11px] text-slate-500 mb-1">
                  المسمى الظاهر ({bt.id})
                </label>
                <input
                  type="text"
                  required
                  value={bt.label}
                  onChange={(e) => {
                    const next = [...draft.bookTypes];
                    next[idx] = { ...bt, label: e.target.value };
                    setDraft({ ...draft, bookTypes: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-500 mb-1">
                  السعر / صفحة (USD)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  required
                  value={bt.basePerPageUsd}
                  onChange={(e) => {
                    const next = [...draft.bookTypes];
                    next[idx] = { ...bt, basePerPageUsd: Number(e.target.value) || 0 };
                    setDraft({ ...draft, bookTypes: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-500 mb-1">
                  أيام العمل الأساسية
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={bt.baseDays}
                  onChange={(e) => {
                    const next = [...draft.bookTypes];
                    next[idx] = { ...bt, baseDays: Number(e.target.value) || 1 };
                    setDraft({ ...draft, bookTypes: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-300/80 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B0F17]">
          ٢. مواصفات الورق (لحساب عرض الكعب بالمليمتر)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {draft.paperStocks.map((ps, idx) => (
            <div
              key={ps.id}
              className="p-4 rounded-xl bg-[#F5F4F0] border border-slate-200 space-y-3"
            >
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  اسم الورق ({ps.id})
                </label>
                <input
                  type="text"
                  required
                  value={ps.label}
                  onChange={(e) => {
                    const next = [...draft.paperStocks];
                    next[idx] = { ...ps, label: e.target.value };
                    setDraft({ ...draft, paperStocks: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  سُمك الورقة الواحدة (mm)
                </label>
                <input
                  type="number"
                  step="0.005"
                  min="0.04"
                  required
                  value={ps.sheetThicknessMm}
                  onChange={(e) => {
                    const next = [...draft.paperStocks];
                    next[idx] = { ...ps, sheetThicknessMm: Number(e.target.value) || 0.1 };
                    setDraft({ ...draft, paperStocks: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-300/80 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#0B0F17]">
            ٣. الخدمات الإضافية المدمجة
          </h3>
          <button
            type="button"
            onClick={() => {
              if (draft.addons.length >= 10) return;
              setDraft({
                ...draft,
                addons: [
                  ...draft.addons,
                  {
                    id: `addon_${Date.now()}`,
                    label: 'خدمة إضافية جديدة',
                    priceUsd: 50,
                    extraDays: 1,
                  },
                ],
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة خيار</span>
          </button>
        </div>

        <div className="space-y-3">
          {draft.addons.map((addon, idx) => (
            <div
              key={addon.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 items-center"
            >
              <div className="sm:col-span-6">
                <label className="block text-[11px] text-slate-500 mb-1">اسم الخدمة</label>
                <input
                  type="text"
                  required
                  value={addon.label}
                  onChange={(e) => {
                    const next = [...draft.addons];
                    next[idx] = { ...addon, label: e.target.value };
                    setDraft({ ...draft, addons: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">السعر (USD)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={addon.priceUsd}
                  onChange={(e) => {
                    const next = [...draft.addons];
                    next[idx] = { ...addon, priceUsd: Number(e.target.value) || 0 };
                    setDraft({ ...draft, addons: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-slate-500 mb-1">أيام إضافية</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={addon.extraDays}
                  onChange={(e) => {
                    const next = [...draft.addons];
                    next[idx] = { ...addon, extraDays: Number(e.target.value) || 0 };
                    setDraft({ ...draft, addons: next });
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-0">
                <button
                  type="button"
                  onClick={() => {
                    setDraft({
                      ...draft,
                      addons: draft.addons.filter((_, i) => i !== idx),
                    });
                  }}
                  aria-label="حذف الخيار"
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
