import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Mail } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { legalLinkClass } from '@/features/legal/LegalPage'
import { seo } from '@/lib/seo'
import { CONTACT_EMAIL } from '@/lib/site'

export const Route = createFileRoute('/contactos')({
  component: ContactPage,
  head: () => seo({
    title: 'Contactos',
    description: 'Contacta a Oportunidades para pedir ajuda, corrigir um anúncio ou exercer os teus direitos de privacidade.',
    path: '/contactos',
  }),
})

function ContactPage() {
  return (
    <>
      <main className="bg-white text-navy">
        <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-6 lg:py-16">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contactos</h1>
          <p className="mt-3 max-w-prose leading-7 text-[#525252]">
            Escreve-nos se precisares de ajuda com a tua conta ou encontrares informação incorrecta num anúncio. Se for sobre um anúncio, inclui o link.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-[#003b8c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            <Mail size={18} aria-hidden="true" />
            {CONTACT_EMAIL}
          </a>
          <section className="mt-8 border-t border-sand-strong pt-6" aria-labelledby="contact-privacy">
            <h2 id="contact-privacy" className="text-lg font-semibold">Pedidos de privacidade</h2>
            <p className="mt-2 leading-7 text-[#525252]">Podes pedir para consultar, corrigir ou apagar os teus dados.</p>
            <Link to="/privacidade" hash="pedidos-de-privacidade" className={`inline-flex min-h-11 items-center gap-2 rounded-sm ${legalLinkClass}`}>
              Como fazer um pedido
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
