export default function robots() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tripmate-platform-nine.vercel.app').replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/explore', '/map', '/stays', '/community', '/pricing', '/privacy', '/terms'],
        disallow: ['/admin/', '/app/', '/api/', '/settings', '/profile', '/notifications', '/reset-password', '/verify-email'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
