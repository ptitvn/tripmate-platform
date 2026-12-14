'use client';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import SettingsContent from '@/components/features/SettingsContent';

export default function LegacySettingsPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Cài đặt tài khoản">
        <SettingsContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
