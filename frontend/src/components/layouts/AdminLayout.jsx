import AdminSidebar from '@/components/navigation/AdminSidebar';
import AdminTopbar from '@/components/navigation/AdminTopbar';

export default function AdminLayout({ title, children }) {
  return (
    <div
      className="font-body antialiased min-h-screen flex text-[#102F43]"
      style={{
        background: 'radial-gradient(circle at 12% 8%, #E6F7F7 0%, #EFF9FA 52%, #F4FAFB 100%)',
      }}
    >
      <AdminSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopbar title={title} />
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
    </div>
  );
}
