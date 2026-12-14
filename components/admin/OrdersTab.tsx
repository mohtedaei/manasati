'use client';

import { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  Eye,
  X,
  Save,
  Loader2,
  Inbox,
  CheckCircle2,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  type OrderStatus,
  type QuoteOrderRecord,
  updateQuoteOrderAdmin,
  deleteQuoteOrderAdmin,
} from '@/lib/mohtedaei-store';

interface OrdersTabProps {
  orders: QuoteOrderRecord[];
  onRefresh: () => Promise<void>;
}

const ALL_STATUSES: OrderStatus[] = [
  'new',
  'reviewing',
  'quoted',
  'in_progress',
  'completed',
  'archived',
];

function formatOrderDate(order: QuoteOrderRecord): string {
  const sec = order.createdAt?.seconds;
  if (!sec) return '—';
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(sec * 1000));
}

export default function OrdersTab({ orders, onRefresh }: OrdersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<QuoteOrderRecord | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveDone, setSaveDone] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.clientName.toLowerCase().includes(q) ||
        item.clientEmail.toLowerCase().includes(q) ||
        item.bookTitle.toLowerCase().includes(q) ||
        item.bookTypeLabel.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      newCount: orders.filter((o) => o.status === 'new').length,
      activeCount: orders.filter((o) =>
        ['reviewing', 'quoted', 'in_progress'].includes(o.status)
      ).length,
      completedCount: orders.filter((o) => o.status === 'completed').length,
    };
  }, [orders]);

  const openOrder = (order: QuoteOrderRecord) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditNotes(order.adminNotes || '');
    setSaveDone(false);
    setConfirmDeleteId(null);
  };

  const handleSave = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    setSaveDone(false);
    try {
      await updateQuoteOrderAdmin(selectedOrder.id, {
        status: editStatus,
        adminNotes: editNotes,
      });
      await onRefresh();
      setSelectedOrder({
        ...selectedOrder,
        status: editStatus,
        adminNotes: editNotes,
      });
      setSaveDone(true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (orderId: string) => {
    setDeletingId(orderId);
    try {
      await deleteQuoteOrderAdmin(orderId);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }
      setConfirmDeleteId(null);
      await onRefresh();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white border border-slate-300/80 rounded-xl p-4">
          <span className="block text-xs text-slate-500 mb-1">إجمالي الطلبات</span>
          <span className="font-display text-2xl font-bold text-[#0B0F17]">{counts.total}</span>
        </div>
        <div className="bg-white border border-slate-300/80 rounded-xl p-4">
          <span className="block text-xs text-slate-500 mb-1">طلبات جديدة</span>
          <span className="font-display text-2xl font-bold text-[#1D4ED8]">{counts.newCount}</span>
        </div>
        <div className="bg-white border border-slate-300/80 rounded-xl p-4">
          <span className="block text-xs text-slate-500 mb-1">قيد المتابعة والتنضيد</span>
          <span className="font-display text-2xl font-bold text-amber-700">{counts.activeCount}</span>
        </div>
        <div className="bg-white border border-slate-300/80 rounded-xl p-4">
          <span className="block text-xs text-slate-500 mb-1">مشاريع مكتملة</span>
          <span className="font-display text-2xl font-bold text-emerald-700">{counts.completedCount}</span>
        </div>
      </div>

      <div className="bg-white border border-slate-300/80 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم المؤلف، البريد، أو عنوان الكتاب..."
            className="w-full pr-10 pl-4 py-2 text-sm bg-[#F5F4F0] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-[#0B0F17] text-white border-[#0B0F17]'
                : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
            }`}
          >
            الكل ({orders.length})
          </button>
          {ALL_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0B0F17] text-white border-[#0B0F17]'
                  : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
              }`}
            >
              {ORDER_STATUS_META[st].label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-300/80 rounded-xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-display text-lg font-bold text-[#0B0F17]">
              لا توجد طلبات مطابقة
            </p>
            <p className="text-sm text-slate-500">
              ستظهر هنا تلقائياً جميع طلبات التنضيد وحساب التكلفة المرسلة من الموقع العام.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-sm">
              <thead>
                <tr className="bg-[#F5F4F0] border-b border-slate-300/80 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">العميل</th>
                  <th className="py-3.5 px-4">الكتاب والنوع</th>
                  <th className="py-3.5 px-4">المواصفات</th>
                  <th className="py-3.5 px-4">التقدير والمدة</th>
                  <th className="py-3.5 px-4">الحالة</th>
                  <th className="py-3.5 px-4">التاريخ</th>
                  <th className="py-3.5 px-4 text-left">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.new;
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#F5F4F0]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-[#0B0F17]">{order.clientName}</div>
                        <div dir="ltr" className="text-xs font-mono text-slate-500 text-right">
                          {order.clientEmail}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-xs">
                        <div className="font-medium text-[#0B0F17] truncate">
                          {order.bookTitle}
                        </div>
                        <div className="text-xs text-slate-500">{order.bookTypeLabel}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-slate-700">
                        <div>{order.pageCount} صفحة · {order.paperStockLabel}</div>
                        <div className="font-mono text-slate-500">كعب {order.spineWidthMm}mm</div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono text-xs font-semibold text-[#0B0F17]">
                          {order.estimatedRange}
                        </div>
                        <div className="text-xs text-slate-500">{order.estimatedDays} يوماً</div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap ${meta.toneClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-slate-500 whitespace-nowrap">
                        {formatOrderDate(order)}
                      </td>
                      <td className="py-3.5 px-4 align-top text-left whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50/70 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>إدارة</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          className="fixed inset-0 z-50 bg-[#0B0F17]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white border border-slate-300 rounded-2xl overflow-hidden shadow-2xl my-auto"
          >
            <div className="px-6 py-4 bg-[#F5F4F0] border-b border-slate-300/80 flex items-center justify-between">
              <div>
                <span className="block text-[11px] font-mono text-slate-500">
                  {selectedOrder.id}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B0F17]">
                  {selectedOrder.bookTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-lg text-slate-500 hover:text-[#0B0F17] hover:bg-white flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F5F4F0] p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="block text-xs text-slate-500">اسم العميل</span>
                  <span className="font-semibold text-[#0B0F17]">{selectedOrder.clientName}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">البريد الإلكتروني</span>
                  <a
                    dir="ltr"
                    href={`mailto:${selectedOrder.clientEmail}`}
                    className="font-mono text-xs text-[#1D4ED8] hover:underline"
                  >
                    {selectedOrder.clientEmail}
                  </a>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">نوع الإصدار</span>
                  <span className="font-medium text-[#0B0F17]">{selectedOrder.bookTypeLabel}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">المواصفات الفنية</span>
                  <span className="font-medium text-[#0B0F17] tabular-nums">
                    {selectedOrder.pageCount} صفحة · {selectedOrder.paperStockLabel} · كعب{' '}
                    {selectedOrder.spineWidthMm}mm
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">التكلفة والمدة التقديرية</span>
                  <span className="font-mono text-xs font-semibold text-[#0B0F17]">
                    {selectedOrder.estimatedRange} ({selectedOrder.estimatedDays} يوماً)
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">تاريخ الإرسال</span>
                  <span className="text-xs text-slate-700">{formatOrderDate(selectedOrder)}</span>
                </div>
              </div>

              {selectedOrder.addons.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">
                    الخدمات الإضافية المطلوبة
                  </span>
                  <ul className="flex flex-wrap gap-2">
                    {selectedOrder.addons.map((addon) => (
                      <li
                        key={addon}
                        className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] border border-slate-200 text-xs text-slate-700"
                      >
                        {addon}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ملاحظات العميل
                </span>
                <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedOrder.notes || 'لا توجد ملاحظات إضافية مرفقة.'}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div>
                  <label
                    htmlFor="order-status-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    حالة الطلب التشغيلية
                  </label>
                  <select
                    id="order-status-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="order-admin-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    ملاحظات الإدارة الداخلية (لا تظهر للعميل)
                  </label>
                  <textarea
                    id="order-admin-notes"
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="سجل هنا تفاصيل التسعير النهائي، المواعيد، أو حالة العينة المجانية..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {saveDone && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم حفظ التعديلات بنجاح.</span>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F5F4F0] border-t border-slate-300/80 flex flex-wrap items-center justify-between gap-3">
              {confirmDeleteId === selectedOrder.id ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={deletingId === selectedOrder.id}
                    onClick={() => handleDelete(selectedOrder.id)}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                  >
                    {deletingId === selectedOrder.id ? 'جارٍ الحذف...' : 'تأكيد الحذف النهائي'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-3 py-2 text-xs text-slate-600 hover:text-[#0B0F17] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedOrder.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف الطلب</span>
                </button>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>حفظ الحالة والملاحظات</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
