import { notFound, rootRouteId } from '@tanstack/react-router'
import { z } from 'zod'

import { mockArticleDetails } from './mock-details'

const API_URL = (import.meta.env.SSR && process.env.API_INTERNAL_URL) || import.meta.env.VITE_API_URL || 'http://localhost:8080'

const ArticleDetailSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string().optional(),
  content: z.string(),
  type: z.string(),
  cover_image_url: z.string().optional(),
  published_at: z.string().optional(),
  author_name: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
})

const ArticleDetailResponseSchema = z.object({
  data: ArticleDetailSchema,
})

export type ArticleDetail = z.infer<typeof ArticleDetailSchema>

export async function fetchArticleDetail(slug: string): Promise<ArticleDetail> {
  const mockArticle = mockArticleDetails.find((article) => article.slug === slug)

  const response = await fetch(`${API_URL}/v1/articles/${encodeURIComponent(slug)}`).catch((error: unknown) => {
    if (!import.meta.env.DEV) throw error
    return undefined
  })
  if (!response && import.meta.env.DEV && mockArticle) return mockArticle
  if (!response) throw new Error('Não foi possível carregar o conteúdo.')
  if (response.status === 404) throw notFound({ routeId: rootRouteId })
  if (!response.ok) throw new Error('Não foi possível carregar o artigo.')
  return ArticleDetailResponseSchema.parse(await response.json()).data
}
