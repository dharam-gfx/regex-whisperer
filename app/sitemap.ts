import type { MetadataRoute } from 'next';
import library from '@/lib/regex-library.json';
import type { RegexLibraryEntry } from '@/lib/types';

const SITE = 'https://regex-whisperer.vercel.app';
const ENTRIES = library as RegexLibraryEntry[];

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();

    const staticRoutes: MetadataRoute.Sitemap = [
        { url: `${SITE}/`,           lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
        { url: `${SITE}/visualizer`, lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
        { url: `${SITE}/explain`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
        { url: `${SITE}/diff`,       lastModified: now, changeFrequency: 'weekly',  priority: 0.85 },
        { url: `${SITE}/library`,    lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
        { url: `${SITE}/cheatsheet`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ];

    const recipes: MetadataRoute.Sitemap = ENTRIES.map((e) => ({
        url:            `${SITE}/regex/${e.id}`,
        lastModified:   now,
        changeFrequency: 'monthly',
        priority:        0.6,
    }));

    return [...staticRoutes, ...recipes];
}
