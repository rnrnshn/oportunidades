import { absoluteSiteUrl, breadcrumbData, isoDate, seo, summarize } from '@/lib/seo'
import { SITE_NAME } from '@/lib/site'
import { createFileRoute } from '@tanstack/react-router'

import { fetchArticleDetail } from '@/features/public/articles/api-detail'
import { ArticleDetailPage } from '@/features/public/article-detail'

export const Route = createFileRoute('/artigos/$slug')({
  loader: ({ params }) => fetchArticleDetail(params.slug),
  component: ArticleDetailPage,
  head: ({ loaderData: article, params }) => {
    const title = article?.title ?? 'Artigo'
    const path = `/artigos/${encodeURIComponent(article?.slug ?? params.slug)}`
    const published = isoDate(article?.published_at)
    return seo({
      title: article?.seo_title?.trim() || title,
      description: summarize(article?.seo_description || article?.excerpt, 'Conteúdo prático para estudar e trabalhar.'),
      path,
      image: article?.cover_image_url,
      type: 'article',
      structuredData: [
        breadcrumbData([{ name: 'Artigos e guias', path: '/artigos' }, { name: title, path }]),
        ...(article ? [{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          mainEntityOfPage: absoluteSiteUrl(path),
          inLanguage: 'pt-MZ',
          ...(published ? { datePublished: published } : {}),
          ...(article.cover_image_url ? { image: absoluteSiteUrl(article.cover_image_url) } : {}),
          ...(article.author_name ? { author: { '@type': 'Person', name: article.author_name } } : {}),
          publisher: { '@type': 'Organization', name: SITE_NAME },
        }] : []),
      ],
    })
  },
})
