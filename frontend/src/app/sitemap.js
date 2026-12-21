export default function sitemap() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tripmate-platform-nine.vercel.app').replace(/\/$/, '');
  const now = new Date();
  const routes = [
    { path: '', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/explore', changeFrequency: 'daily', priority: 0.9 },
    { path: '/map', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/stays', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/community', changeFrequency: 'daily', priority: 0.8 },
    { path: '/pricing', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ];
  return routes.map(r => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
