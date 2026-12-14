import type { Metadata } from 'next';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'لوحة التحكم الإدارية — منصة مهتدائي',
  description: 'إدارة طلبات التنضيد ومعرض الكتب والخدمات والتسعير لمنصة مهتدائي.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
