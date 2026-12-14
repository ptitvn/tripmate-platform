import { Suspense } from 'react';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AiPlannerApp from '@/components/ai/AiPlannerApp';

export const metadata = {
  title: 'AI Travel Planner',
};

export default function AiPlannerPage() {
  return (
    <WorkspaceLayout title="AI Travel Planner">
      <ProtectedRoute>
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-on-surface-muted">
              Đang khởi tạo AI Travel Planner…
            </div>
          }
        >
          <AiPlannerApp />
        </Suspense>
      </ProtectedRoute>
    </WorkspaceLayout>
  );
}
