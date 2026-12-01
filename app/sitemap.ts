import type { MetadataRoute } from 'next'
import { SECTION_PAGES } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    ...SECTION_PAGES.map((page) => ({ url: `${SITE_URL}/${page.slug}`, changeFrequency: 'weekly' as const, priority: 0.8 })),
    { url: `${SITE_URL}/add-to-your-site`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ]
}
