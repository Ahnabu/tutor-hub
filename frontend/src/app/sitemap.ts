import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://tutorhub.com.bd').replace(/\/$/, '');
  const currentDate = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/teachers`,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/marketplace`,
      lastModified: currentDate,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/marketplace/create`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
  ];

  // Dynamically include public teacher resume URLs for search engine indexing
  const rawBackendUrl =
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1\/?$/, '') ||
    'https://backend-five-rosy-71.vercel.app';
  const backendUrl = rawBackendUrl.replace(/\/$/, '');

  try {
    const res = await fetch(`${backendUrl}/api/v1/teachers?limit=50`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = await res.json();
      const teachers: Array<{ slug?: string; id: string }> = json?.data?.teachers || [];
      const teacherRoutes: MetadataRoute.Sitemap = teachers
        .filter((t) => Boolean(t.slug || t.id))
        .map((t) => ({
          url: `${baseUrl}/teachers/${t.slug || t.id}`,
          lastModified: currentDate,
          changeFrequency: 'weekly',
          priority: 0.85,
        }));

      return [...staticRoutes, ...teacherRoutes];
    }
  } catch {
    // Gracefully fall back to static routes if backend is unreachable during build
  }

  return staticRoutes;
}
