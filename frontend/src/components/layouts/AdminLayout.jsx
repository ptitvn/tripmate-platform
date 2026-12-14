import AdminSidebar from '@/components/navigation/AdminSidebar';
import AdminTopbar from '@/components/navigation/AdminTopbar';

export default function AdminLayout({ title, children }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex">
      <AdminSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopbar title={title} />
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
    </div>
  );
}
