import { redirect } from '@tanstack/react-router'
import { useEffect } from 'react'

// Old public account pages now live in the dashboard. beforeLoad answers with a redirect
// (a server redirect on the first request); the page below covers a client that still renders it.
export function redirectToDashboard(href: string) {
  return () => {
    throw redirect({ href })
  }
}

export function DashboardRedirect({ href }: { href: string }) {
  useEffect(() => {
    window.location.replace(href)
  }, [href])

  return (
    <main id="main-content" className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <h1 className="text-2xl font-bold text-navy">A abrir a sua conta…</h1>
      <p className="mt-3 text-sm text-[#525252]">A gestão da conta está disponível no Painel Oportunidades.</p>
      <a href={href} className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white">
        Abrir a minha conta
      </a>
    </main>
  )
}
