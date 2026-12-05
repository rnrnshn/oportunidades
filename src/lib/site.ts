export const CONTACT_EMAIL = 'geral@oportunidades.social'

// Links without an href are hidden, so the social section only appears once real profiles exist.
export const SOCIAL_LINKS: Array<{ label: 'Facebook' | 'LinkedIn' | 'Instagram' | 'X' | 'YouTube'; href: string }> = [
  { label: 'Facebook', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'Instagram', href: '' },
  { label: 'X', href: '' },
  { label: 'YouTube', href: '' },
]

export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? 'https://oportunidades.social').replace(/\/$/, '')
export const DASHBOARD_URL = (import.meta.env.VITE_DASHBOARD_URL ?? 'https://admin.oportunidades.social').replace(/\/$/, '')
// Account, profile, saved items and job matches are managed in the dashboard for every role.
// The public site only links or redirects there (see AGENTS.md).
export const DASHBOARD_ACCOUNT_URL = `${DASHBOARD_URL}/account`
export const DASHBOARD_PROFILE_URL = `${DASHBOARD_URL}/profile`
export const DASHBOARD_FOR_YOU_URL = `${DASHBOARD_URL}/for-you`
export const DASHBOARD_SAVED_URL = `${DASHBOARD_URL}/saved`
export const SITE_NAME = 'Oportunidades'
export const DEFAULT_SHARE_IMAGE = '/hero-image.png'
