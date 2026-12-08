import type { Metadata } from 'next';
import AdminLoader from './AdminLoader';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminLoader />;
}
