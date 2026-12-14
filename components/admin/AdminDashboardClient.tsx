'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  LayoutDashboard,
  Inbox,
  BookOpen,
  Layers,
  Sliders,
  ShieldCheck,
  ExternalLink,
  LogOut,
  RefreshCw,
  DatabaseZap,
  Menu,
  X,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import AdminAuthGate from './AdminAuthGate';
import OrdersTab from './OrdersTab';
import PortfolioTab from './PortfolioTab';
import ServicesTab from './ServicesTab';
import PricingTab from './PricingTab';
import AdminsTab from './AdminsTab';
import {
  ORDER_STATUS_META,
  type AdminUserDoc,
  type PortfolioProjectDoc,
  type PricingConfigDoc,
  type QuoteOrderRecord,
  type ServiceDoc,
  fetchAllAdmins,
  fetchAllPortfolioProjectsAdmin,
  fetchAllQuoteOrders,
  fetchAllServicesAdmin,
  fetchPublicPricingConfig,
  seedInitialSiteData,
} from '@/lib/mohtedaei-store';

type AdminTabId =
  | 'overview'
  | 'orders'
  | 'portfolio'
  | 'services'
  | 'pricing'
  | 'admins';

interface AdminWorkspaceProps {
  adminEmail: string;
  adminName: string;
  adminUid: string;
  logOut: () => Promise<void>;
}

function AdminWorkspace({
  adminEmail,
  adminName,
  adminUid,
  logOut,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [orders, setOrders] = useState<QuoteOrderRecord[]>([]);
  const [projects, setProjects] = useState<PortfolioProjectDoc[]>([]);
  const [services, setServices] = useState<ServiceDoc[]>([]);
  const [pricing, setPricing] = useState<PricingConfigDoc | null>(null);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [ordList, projList, srvList, priceDoc, admList] = await Promise.all([
        fetchAllQuoteOrders(),
        fetchAllPortfolioProjectsAdmin(),
        fetchAllServicesAdmin(),
        fetchPublicPricingConfig(),
        fetchAllAdmins(),
      ]);
      setOrders(ordList);
      setProjects(projList);
      setServices(srvList);
      setPricing(priceDoc);
      setAdmins(admList);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllQuoteOrders(),
      fetchAllPortfolioProjectsAdmin(),
      fetchAllServicesAdmin(),
      fetchPublicPricingConfig(),
      fetchAllAdmins(),
    ])
      .then(([ordList, projList, srvList, priceDoc, admList]) => {
        if (!active) return;
        setOrders(ordList);
        setProjects(projList);
        setServices(srvList);
        setPricing(priceDoc);
        setAdmins(admList);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedInitialSiteData({
        uid: adminUid,
        email: adminEmail,
        displayName: adminName,
      });
      await loadAll();
    } finally {
      setSeeding(false);
    }
  };

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const catalogUninitialized = projects.length === 0 || services.length === 0 || !pricing;

  const navItems: {
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'orders', label: 'طلبات التنضيد', icon: Inbox, badge: newOrdersCount },
    { id: 'portfolio', label: 'معرض الأعمال', icon: BookOpen },
    { id: 'services', label: 'الخدمات التخصصية', icon: Layers },
    { id: 'pricing', label: 'الأسعار والورق', icon: Sliders },
    { id: 'admins', label: 'فريق الإدارة', icon: ShieldCheck },
  ];

  const activeNavLabel =
    navItems.find((item) => item.id === activeTab)?.label || 'نظرة عامة';

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#0B0F17] flex">
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B0F17] text-slate-200 border-l border-slate-800 sticky top-0 h-screen">
        <div className="p-5 border-b border-slate-800">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-white rounded-xl px-3.5 py-2 w-full"
          >
            <Image
              src="/assets/aistudio/_______1_836ee70a.png"
              alt="مهتدائي"
              width={136}
              height={55}
              className="h-8 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </Link>
          <p className="text-[11px] font-mono text-slate-400 text-center mt-2.5 tracking-wider">
            MOHTEDAEI ADMIN CMS
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="px-2">
            <div className="text-xs font-semibold text-white truncate">{adminName}</div>
            <div dir="ltr" className="text-[11px] font-mono text-slate-400 truncate text-right">
              {adminEmail}
            </div>
          </div>

          <button
            type="button"
            onClick={() => logOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-700 hover:text-white hover:border-slate-500 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 bg-[#0B0F17]/75 lg:hidden flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 bg-[#0B0F17] text-slate-200 h-full flex flex-col justify-between p-4"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="bg-white rounded-lg px-3 py-1.5">
                  <Image
                    src="/assets/aistudio/_______1_836ee70a.png"
                    alt="مهتدائي"
                    width={110}
                    height={44}
                    className="h-7 w-auto object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-slate-300 hover:text-white"
                  aria-label="إغلاق القائمة"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                        active ? 'bg-[#1D4ED8] text-white' : 'text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-white/20">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={() => logOut()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 rounded-xl"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-300/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                لوحة الإدارة /{' '}
              </span>
              <h1 className="font-display text-base sm:text-lg font-bold text-[#0B0F17] inline">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {catalogUninitialized && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDefaults}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B0F17] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
              >
                {seeding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <DatabaseZap className="w-3.5 h-3.5" />
                )}
                <span>مزامنة البيانات الافتراضية</span>
              </button>
            )}

            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadAll()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-[#F5F4F0] border border-slate-300 rounded-xl hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
            >
              <span>عرض الموقع</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-600">
              <Loader2 className="w-7 h-7 animate-spin text-[#1D4ED8]" />
              <p className="text-sm font-medium">جارٍ تحميل بيانات المنصة...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {catalogUninitialized && (
                    <div className="bg-white border border-blue-300 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h2 className="font-display text-lg font-bold text-[#0B0F17]">
                          مزامنة أولية لقاعدة البيانات
                        </h2>
                        <p className="text-sm text-slate-600">
                          النماذج والخدمات والأسعار الافتراضية معروضة حالياً من الكود. انقر لمزامنتها إلى Firestore وإدارتها بالكامل من هنا.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedDefaults}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl shrink-0 cursor-pointer"
                      >
                        {seeding ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <DatabaseZap className="w-4 h-4" />
                        )}
                        <span>تفعيل ومزامنة البيانات الآن</span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                    <div className="bg-white border border-slate-300/80 rounded-2xl p-5">
                      <span className="block text-xs text-slate-500 mb-1.5">
                        طلبات التنضيد الواردة
                      </span>
                      <span className="font-display text-3xl font-bold text-[#0B0F17]">
                        {orders.length}
                      </span>
                    </div>
                    <div className="bg-white border border-slate-300/80 rounded-2xl p-5">
                      <span className="block text-xs text-slate-500 mb-1.5">
                        طلبات بانتظار المراجعة
                      </span>
                      <span className="font-display text-3xl font-bold text-[#1D4ED8]">
                        {newOrdersCount}
                      </span>
                    </div>
                    <div className="bg-white border border-slate-300/80 rounded-2xl p-5">
                      <span className="block text-xs text-slate-500 mb-1.5">
                        نماذج المعرض المسجلة
                      </span>
                      <span className="font-display text-3xl font-bold text-[#0B0F17]">
                        {projects.length}
                      </span>
                    </div>
                    <div className="bg-white border border-slate-300/80 rounded-2xl p-5">
                      <span className="block text-xs text-slate-500 mb-1.5">
                        الخدمات التخصصية
                      </span>
                      <span className="font-display text-3xl font-bold text-[#0B0F17]">
                        {services.length}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white border border-slate-300/80 rounded-2xl overflow-hidden">
                      <div className="px-5 py-4 bg-[#F5F4F0] border-b border-slate-300/80 flex items-center justify-between">
                        <h3 className="font-display font-bold text-base text-[#0B0F17]">
                          أحدث طلبات التنضيد
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          <span>عرض كل الطلبات</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {orders.length === 0 ? (
                        <div className="p-10 text-center text-sm text-slate-500">
                          لم تصل طلبات جديدة بعد. بمجرد إرسال أي زائر لطلب من حاسبة الموقع سيظهر هنا فوراً.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200">
                          {orders.slice(0, 5).map((ord) => {
                            const st = ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.new;
                            return (
                              <div
                                key={ord.id}
                                className="p-4 flex items-center justify-between gap-4"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-[#0B0F17] truncate">
                                    {ord.bookTitle}
                                  </div>
                                  <div className="text-xs text-slate-500 tabular-nums">
                                    {ord.clientName} · {ord.pageCount} صفحة · {ord.estimatedRange}
                                  </div>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded-md border text-xs font-medium shrink-0 ${st.toneClass}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-4 bg-white border border-slate-300/80 rounded-2xl p-5 space-y-3">
                      <h3 className="font-display font-bold text-base text-[#0B0F17]">
                        اختصارات الإدارة السريعة
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('portfolio')}
                        className="w-full p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 hover:border-[#1D4ED8] text-right flex items-center justify-between cursor-pointer"
                      >
                        <span className="text-sm font-medium">تحديث معرض الأعمال</span>
                        <ArrowLeft className="w-4 h-4 text-slate-500" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('pricing')}
                        className="w-full p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 hover:border-[#1D4ED8] text-right flex items-center justify-between cursor-pointer"
                      >
                        <span className="text-sm font-medium">تعديل تسعير الصفحة والورق</span>
                        <ArrowLeft className="w-4 h-4 text-slate-500" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('services')}
                        className="w-full p-3.5 rounded-xl bg-[#F5F4F0] border border-slate-200 hover:border-[#1D4ED8] text-right flex items-center justify-between cursor-pointer"
                      >
                        <span className="text-sm font-medium">تحرير الخدمات التخصصية</span>
                        <ArrowLeft className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <OrdersTab orders={orders} onRefresh={loadAll} />
              )}

              {activeTab === 'portfolio' && (
                <PortfolioTab
                  projects={projects}
                  onRefresh={loadAll}
                  onSeedDefaults={handleSeedDefaults}
                  seeding={seeding}
                />
              )}

              {activeTab === 'services' && (
                <ServicesTab
                  services={services}
                  onRefresh={loadAll}
                  onSeedDefaults={handleSeedDefaults}
                  seeding={seeding}
                />
              )}

              {activeTab === 'pricing' && (
                <PricingTab
                  key={pricing?.updatedAt?.seconds ?? 'default'}
                  pricing={pricing}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'admins' && (
                <AdminsTab
                  admins={admins}
                  currentAdmin={{ uid: adminUid, email: adminEmail, name: adminName }}
                  onRefresh={loadAll}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboardClient() {
  return (
    <AdminAuthGate>
      {({ adminEmail, adminName, adminUid, logOut }) => (
        <AdminWorkspace
          adminEmail={adminEmail}
          adminName={adminName}
          adminUid={adminUid}
          logOut={logOut}
        />
      )}
    </AdminAuthGate>
  );
}
