import { Link } from '@tanstack/react-router'

import { CONTACT_EMAIL } from '@/lib/site'

import { LegalPage, legalLinkClass, type LegalSection } from './LegalPage'

const sections: LegalSection[] = [
  {
    title: 'Sessão na Oportunidades',
    body: (
      <>
        <p>Ao iniciares sessão, a API da Oportunidades coloca o cookie <code>refresh_token</code>. É um cookie próprio e necessário para renovar a sessão sem voltares a introduzir a palavra-passe.</p>
        <p>Por defeito, o cookie dura 30 dias a partir da emissão ou renovação. Terminar sessão remove-o desse navegador.</p>
      </>
    ),
  },
  {
    title: 'Preferências no navegador',
    body: (
      <>
        <p>Ao fechares o aviso de cookies, guardamos essa escolha no armazenamento local do navegador. Assim, o aviso não volta a aparecer nesse navegador até limpar os dados do site ou surgir uma nova versão do aviso.</p>
        <p>No painel da conta, as preferências de idioma e de notificações também ficam guardadas no navegador. Estas preferências são distintas das inscrições por email ou WhatsApp.</p>
      </>
    ),
  },
  {
    title: 'Serviços externos',
    body: (
      <p>O alojamento e os serviços de segurança da plataforma podem receber dados técnicos, como o endereço IP, para entregar páginas e proteger o site. Ao seguires uma ligação para um portal de emprego, instituição ou rede social, esse site pode usar os seus próprios cookies. Para saberes que dados a Oportunidades trata, consulta a <Link to="/privacidade" className={legalLinkClass}>Política de Privacidade</Link>.</p>
    ),
  },
  {
    title: 'Medição do desempenho',
    body: <p>Usamos o Cloudflare Web Analytics para medir o desempenho das páginas, como o tempo de carregamento, sem recorrer a cookies de análise. Os registos de utilização das recomendações descritos na <Link to="/privacidade" className={legalLinkClass}>Política de Privacidade</Link> são enviados ao nosso servidor quando usas essa funcionalidade.</p>,
  },
  {
    title: 'Como gerir os dados do navegador',
    body: (
      <p>Podes apagar ou bloquear cookies nas definições do navegador. Bloquear o cookie de sessão pode impedir a entrada na conta ou fazer com que a sessão termine. Limpar os dados do painel também repõe as preferências locais. Para esclarecimentos, escreve para <a href={`mailto:${CONTACT_EMAIL}`} className={legalLinkClass}>{CONTACT_EMAIL}</a>.</p>
    ),
  },
]

export function CookiesPage() {
  return (
    <LegalPage
      title="Política de Cookies"
      updatedAt="15 de dezembro de 2026"
      intro="Esta política explica como mantemos a sessão, que preferências ficam no navegador e como podes geri-las."
      sections={sections}
    />
  )
}
