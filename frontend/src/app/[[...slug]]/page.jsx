import { notFound } from 'next/navigation';
import { screens, loaders } from '@/lib/screens';
import { getScreenLayoutType } from '@/config/screen-layouts';
import ScreenShell from '@/components/ScreenShell';
import ScreenIndex from '@/components/ScreenIndex';
import HomePage from '@/components/home/HomePage';
import PublicLayout from '@/components/layouts/PublicLayout';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import TripLayout from '@/components/layouts/TripLayout';
import AdminLayout from '@/components/layouts/AdminLayout';

function findScreen(path) {
  const byPath = screens.find(item => item.path === path);
  if (byPath) return byPath;
  if (path.startsWith('/screens/')) {
    const id = path.slice('/screens/'.length);
    if (loaders[id]) {
      return screens.find(item => item.id === id) || { id, path, title: `Stitch Frame ${id}` };
    }
  }
  return null;
}

function isDesignPreviewEnabled() {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_DESIGN_PREVIEW === 'true';
}

export async function generateMetadata({ params }) {
  const { slug = [] } = await params;
  const path = '/' + slug.join('/');
  if ((path === '/design-index' || path.startsWith('/screens/')) && !isDesignPreviewEnabled()) {
    return { title: 'TripMate AI' };
  }
  const screen = findScreen(path);
  return { title: screen?.title || (path === '/design-index' ? 'Danh mục giao diện' : 'TripMate AI') };
}

export default async function Page({ params }) {
  const { slug = [] } = await params;
  const path = '/' + slug.join('/');
  if ((path === '/design-index' || path.startsWith('/screens/')) && !isDesignPreviewEnabled()) {
    notFound();
  }
  if (path === '/') return <HomePage />;
  if (path === '/design-index') return <ScreenIndex screens={screens} />;

  const screen = findScreen(path);
  if (!screen) notFound();

  const { default: ScreenComponent } = await loaders[screen.id]();
  const layoutType = getScreenLayoutType(screen.id);

  let content = <ScreenComponent />;
  if (layoutType === 'public') {
    content = <PublicLayout>{content}</PublicLayout>;
  } else if (layoutType === 'public-nofooter') {
    content = <PublicLayout hideFooter>{content}</PublicLayout>;
  } else if (layoutType === 'workspace') {
    content = <WorkspaceLayout title={screen.title}>{content}</WorkspaceLayout>;
  } else if (layoutType === 'trip') {
    content = <TripLayout title={screen.title}>{content}</TripLayout>;
  } else if (layoutType === 'admin') {
    content = <AdminLayout title={screen.title}>{content}</AdminLayout>;
  }

  return <ScreenShell key={screen.id}>{content}</ScreenShell>;
}
