'use client';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';

/**
 * Persistent Nested Layout cho toàn bộ không gian làm việc (/app/*).
 * UserSidebar và WorkspaceTopbar được giữ nguyên trạng thái khi điều hướng giữa mọi chức năng.
 */
export default function AppWorkspaceRootLayout({ children }) {
  return (
    <ProtectedRoute>
      <WorkspaceLayout>{children}</WorkspaceLayout>
    </ProtectedRoute>
  );
}
