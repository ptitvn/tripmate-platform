import UserSidebar from '@/components/navigation/UserSidebar';
import WorkspaceTopbar from '@/components/navigation/WorkspaceTopbar';

export default function WorkspaceLayout({ title, children }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex">
      <UserSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <WorkspaceTopbar title={title} />
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
    </div>
  );
}
