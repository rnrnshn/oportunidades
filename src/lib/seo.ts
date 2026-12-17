import type { MetaDescriptor } from '@tanstack/react-router'

import { DEFAULT_SHARE_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site'

type SeoInput = {
  title: string
  description: string
  path: string
  image?: string | null
  type?: 'website' | 'article'
  structuredData?: NonNullable<Extract<MetaDescriptor, { 'script:ld+json': unknown }>['script:ld+json']>[]
  noIndex?: boolean
}

export function absoluteSiteUrl(url: string) {
  return /^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export function summarize(text: string | undefined, fallback: string, max = 160) {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!clean) return fallback
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}

export function seo({ title, description, path, image, type = 'website', structuredData = [], noIndex = false }: SeoInput) {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`
  const url = absoluteSiteUrl(path)
  const imageUrl = absoluteSiteUrl(image || DEFAULT_SHARE_IMAGE)
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:locale', content: 'pt_MZ' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:image', content: imageUrl },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
      ...(noIndex ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    ],
    scripts: structuredData.map((data) => ({
      type: 'application/ld+json',
      children: JSON.stringify(data).replace(/</g, '\\u003c'),
    })),
    links: [{ rel: 'canonical', href: url }],
  }
}

export function breadcrumbData(items: ReadonlyArray<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absoluteSiteUrl(path),
    })),
  }
}

export function isoDate(value: string | undefined | null) {
  return value && /^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value) && Number.isFinite(Date.parse(value)) ? value : undefined
}
