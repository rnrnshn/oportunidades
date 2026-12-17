export const CONTACT_EMAIL = 'geral@oportunidades.social'
export const LEGAL_OPERATOR_NAME = import.meta.env.VITE_LEGAL_OPERATOR_NAME?.trim()
export const LEGAL_OPERATOR_ADDRESS = import.meta.env.VITE_LEGAL_OPERATOR_ADDRESS?.trim()

// Links without an href are hidden, so the social section only appears once real profiles exist.
export const SOCIAL_LINKS: Array<{ label: 'Facebook' | 'LinkedIn' | 'Instagram' | 'X' | 'YouTube'; href: string }> = [
  { label: 'Facebook', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'Instagram', href: '' },
  { label: 'X', href: '' },
  { label: 'YouTube', href: '' },
]

export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? 'https://oportunidades.social').replace(/\/$/, '')
export const DASHBOARD_URL = (import.meta.env.VITE_DASHBOARD_URL ?? (import.meta.env.DEV ? 'http://localhost:3011' : 'https://admin.oportunidades.social')).replace(/\/$/, '')
// Account settings and Guardadas are managed in the dashboard for every role; the profile and
// job matches live on this site at /oportunidades-para-ti (see AGENTS.md §17).
export const DASHBOARD_ACCOUNT_URL = `${DASHBOARD_URL}/account`
export const DASHBOARD_SAVED_URL = `${DASHBOARD_URL}/saved`
export const SITE_NAME = 'Oportunidades'
export const DEFAULT_SHARE_IMAGE = '/hero-image.png'
