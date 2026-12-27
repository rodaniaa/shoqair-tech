import type { MetadataRoute } from 'next';
import { getServerRepositories } from '@/infrastructure/repositories/factory';
import { getSiteUrl } from '@/infrastructure/supabase/config';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const repos = await getServerRepositories();
  const [categories, products] = await Promise.all([
    repos.categories.listAll(),
    repos.products.list(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/offers`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/search`, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((c) => c.parentId === null)
    .map((c) => ({
      url: `${siteUrl}/categories/${encodeURIComponent(c.slug)}`,
      changeFrequency: 'daily',
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${siteUrl}/products/${encodeURIComponent(p.slug)}`,
    lastModified: p.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
