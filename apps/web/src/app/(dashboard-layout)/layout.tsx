'use client';

import { Layout } from '@/components/layout';
import ProtectedRoute from '@/modules/auth/components/protected-route';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}
