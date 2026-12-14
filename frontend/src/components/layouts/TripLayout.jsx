import UserSidebar from '@/components/navigation/UserSidebar';
import WorkspaceTopbar from '@/components/navigation/WorkspaceTopbar';
import { TripHeader } from '@/components/navigation/TripNavigation';

export default function TripLayout({ title, tripMeta, children }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex">
      <UserSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <WorkspaceTopbar title={title} />
        <TripHeader {...(tripMeta || {})} />
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
    </div>
  );
}
