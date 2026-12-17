import { Link } from '@tanstack/react-router'
import { useEffect, useId, useState } from 'react'

import { Button } from '@/components/ui/button'
import { legalLinkClass } from '@/features/legal/LegalPage'

const COOKIE_NOTICE_KEY = 'oportunidades-cookie-notice-v1'
const COOKIE_NOTICE_READ = 'read'

export function CookieNotice() {
  const titleId = useId()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      setVisible(window.localStorage.getItem(COOKIE_NOTICE_KEY) !== COOKIE_NOTICE_READ)
    } catch {
      setVisible(true)
    }
  }, [])

  function dismiss() {
    setVisible(false)
    try {
      window.localStorage.setItem(COOKIE_NOTICE_KEY, COOKIE_NOTICE_READ)
    } catch {
      // The notice still closes when browser storage is unavailable.
    }
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }

  if (!visible) return null

  return (
    <aside
      aria-labelledby={titleId}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-xl border border-[var(--surface-border)] bg-white px-5 py-4 text-center text-navy shadow-lg lg:right-6 lg:bottom-6 lg:left-auto lg:mx-0 lg:w-96 lg:p-5 lg:text-left"
    >
      <h2 id={titleId} className="text-base font-semibold">Cookies e privacidade</h2>
      <p className="mt-1 text-sm leading-6 text-[#525252]">
        Usamos um cookie para manter a tua sessão iniciada. Medimos o desempenho do site sem cookies de análise.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 lg:justify-between">
        <Link to="/cookies" className={`inline-flex min-h-11 items-center text-sm ${legalLinkClass}`}>
          Política de Cookies
        </Link>
        <Button type="button" onClick={dismiss} className="focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          Entendi
        </Button>
      </div>
    </aside>
  )
}
