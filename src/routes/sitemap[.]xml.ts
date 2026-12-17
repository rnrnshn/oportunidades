import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { isOpportunityOpen } from '@/features/public/opportunities/indexability'
import { apiUrl } from '@/lib/api-client'

import { SITE_URL } from '@/lib/site'

const staticPaths = ['/', '/about', '/contactos', '/termos', '/privacidade', '/cookies', '/oportunidades-para-ti']

const listingSchema = z.object({
  data: z.array(z.object({
    id: z.string().optional(),
    slug: z.string().optional(),
    type: z.string().optional(),
    university_id: z.string().optional(),
    deadline: z.string().nullish(),
    is_active: z.boolean().optional(),
  })),
  meta: z.object({ total_pages: z.number().int().nonnegative().optional() }).optional(),
})
type Listed = z.infer<typeof listingSchema>['data'][number]

function detailPaths(items: Listed[], prefix: string, field: 'slug' | 'id' = 'slug') {
  return items.flatMap((item) => item[field] ? [`${prefix}/${encodeURIComponent(item[field])}`] : [])
}

async function listAll(path: string, filters = ''): Promise<Listed[]> {
  const items: Listed[] = []
  for (let page = 1; ; page++) {
    const response = await fetch(apiUrl(`${path}?${filters}per_page=100&page=${page}`), { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`Falha ao carregar ${path}`)
    const body = listingSchema.parse(await response.json())
    items.push(...body.data)
    if (!body.meta?.total_pages || page >= body.meta.total_pages) break
  }
  return items
}

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const results = await Promise.allSettled([
          listAll('/v1/opportunities', 'active=true&verified=true&'),
          listAll('/v1/articles'),
          listAll('/v1/catalog/universities', 'verified=true&'),
          listAll('/v1/catalog/courses'),
          listAll('/v1/mentorship/mentors'),
        ])
        if (results.every((result) => result.status === 'rejected')) {
          return new Response('Mapa do site temporariamente indisponível.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
        }
        const [openings, articles, universities, courses, mentors] = results.map((result) => result.status === 'fulfilled' ? result.value : [])
        const opportunities = openings.filter((item) => item.slug && isOpportunityOpen(item))
        const verifiedUniversityIds = new Set(universities.map((university) => university.id))
        const visibleCourses = courses.filter((course) => course.university_id && verifiedUniversityIds.has(course.university_id))
        const paths = [
          ...staticPaths,
          ...(opportunities.length > 0 ? ['/oportunidades'] : []),
          ...(opportunities.some((item) => item.type === 'bolsa') ? ['/bolsas'] : []),
          ...(opportunities.some((item) => item.type === 'estagio') ? ['/estagios'] : []),
          ...(opportunities.some((item) => item.type === 'emprego') ? ['/empregos'] : []),
          ...(articles.length > 0 ? ['/artigos'] : []),
          ...(universities.length > 0 ? ['/universidades'] : []),
          ...(visibleCourses.length > 0 ? ['/cursos'] : []),
          ...(mentors.length > 0 ? ['/mentoria'] : []),
          ...detailPaths(opportunities.filter((item) => item.type === 'bolsa'), '/bolsas'),
          ...detailPaths(opportunities.filter((item) => item.type !== 'bolsa'), '/oportunidades'),
          ...detailPaths(articles, '/artigos'),
          ...detailPaths(universities, '/universities'),
          ...detailPaths(visibleCourses, '/cursos'),
          ...detailPaths(mentors, '/mentoria', 'id'),
        ]
        const urls = [...new Set(paths)].map((path) => `  <url><loc>${escapeXml(`${SITE_URL}${path}`)}</loc></url>`).join('\n')
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
        return new Response(xml, {
          headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': results.some((result) => result.status === 'rejected') ? 'no-store' : 'public, max-age=3600' },
        })
      },
    },
  },
})
