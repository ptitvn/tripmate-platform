'use client';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProfileContent from '@/components/features/ProfileContent';

export default function LegacyProfilePage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Hồ sơ cá nhân">
        <ProfileContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
