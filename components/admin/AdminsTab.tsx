'use client';

import { useState } from 'react';
import { ShieldCheck, UserPlus, Trash2, Loader2 } from 'lucide-react';
import {
  type AdminUserDoc,
  saveAdminUser,
  deleteAdminUser,
} from '@/lib/mohtedaei-store';

interface AdminsTabProps {
  admins: AdminUserDoc[];
  currentAdmin: { uid: string; email: string; name: string };
  onRefresh: () => Promise<void>;
}

export default function AdminsTab({
  admins,
  currentAdmin,
  onRefresh,
}: AdminsTabProps) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'editor' | 'owner'>('editor');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUid = uid.trim();
    const cleanEmail = email.trim();
    const cleanName = displayName.trim();

    if (!/^[a-zA-Z0-9_-]{6,128}$/.test(cleanUid)) {
      setErrorMsg('معرف المستخدم (UID) يجب أن يتكون من أحرف إنجليزية وأرقام فقط.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صالح.');
      return;
    }
    if (cleanName.length < 2) {
      setErrorMsg('يرجى إدخال اسم المشرف.');
      return;
    }

    setSaving(true);
    try {
      await saveAdminUser(cleanUid, {
        email: cleanEmail,
        displayName: cleanName,
        role,
      });
      setUid('');
      setEmail('');
      setDisplayName('');
      await onRefresh();
    } catch {
      setErrorMsg('تعذر إضافة المشرف، تأكد من صحة البيانات.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (targetUid: string) => {
    if (targetUid === currentAdmin.uid) return;
    await deleteAdminUser(targetUid);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#0B0F17]">
          إدارة صلاحيات الفريق والمشرفين
        </h2>
        <p className="text-sm text-slate-500">
          يتمتع الحساب الرئيسي بصلاحية كاملة، ويمكنك منح مشرفين إضافيين صلاحية الدخول عبر معرفهم (UID).
        </p>
      </div>

      <div className="bg-white border border-slate-300/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#0B0F17] text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-[#0B0F17]">
              {currentAdmin.name} (الحساب النشط)
            </div>
            <div dir="ltr" className="text-xs font-mono text-slate-500 text-right">
              {currentAdmin.email} · UID: {currentAdmin.uid}
            </div>
          </div>
        </div>
        <span className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-50 text-[#1D4ED8] border border-blue-200">
          مالك المنصة الرئيسي
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-300/80 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F5F4F0] border-b border-slate-300/80 font-display font-bold text-sm text-[#0B0F17]">
            سجل المشرفين المسجلين ({admins.length})
          </div>
          {admins.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              لا توجد سجلات مشرفين إضافيين في قاعدة البيانات حتى الآن.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {admins.map((adm) => (
                <div
                  key={adm.uid}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#0B0F17]">
                      {adm.displayName}
                    </div>
                    <div dir="ltr" className="text-xs font-mono text-slate-500 text-right">
                      {adm.email} · {adm.uid}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F5F4F0] border border-slate-200 text-slate-700">
                      {adm.role === 'owner' ? 'مالك' : 'محرر'}
                    </span>
                    {adm.uid !== currentAdmin.uid && (
                      <button
                        type="button"
                        onClick={() => handleRemove(adm.uid)}
                        aria-label={`إزالة ${adm.displayName}`}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 bg-white border border-slate-300/80 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 font-display font-bold text-base text-[#0B0F17]">
            <UserPlus className="w-4 h-4 text-[#1D4ED8]" />
            <span>إضافة مشرف جديد</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              معرف Firebase للمستخدم (UID)
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="e.g. xK92mQp..."
              className="w-full px-3 py-2 text-sm font-mono text-left bg-[#F5F4F0] border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              البريد الإلكتروني (Google)
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@mohtedaei.com"
              className="w-full px-3 py-2 text-sm font-mono text-left bg-[#F5F4F0] border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              الاسم الظاهر
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="أحمد المحرر"
              className="w-full px-3 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              مستوى الصلاحية
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'editor' | 'owner')}
              className="w-full px-3 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-xl"
            >
              <option value="editor">محرر ومشرف طلبات</option>
              <option value="owner">مالك بصلاحية كاملة</option>
            </select>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>حفظ المشرف</span>
          </button>
        </form>
      </div>
    </div>
  );
}
