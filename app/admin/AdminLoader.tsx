'use client';

import dynamic from 'next/dynamic';

// The admin panel (Firebase Auth + Firestore editor) only ever runs in the browser
const AdminApp = dynamic(() => import('@/components/admin/AdminApp'), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-black" />,
});

export default function AdminLoader() {
  return <AdminApp />;
}
