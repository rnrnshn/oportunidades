import { Link } from '@tanstack/react-router'

import { CONTACT_EMAIL } from '@/lib/site'

import { LegalPage, type LegalSection } from './LegalPage'

const email = (
  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand hover:underline">
    {CONTACT_EMAIL}
  </a>
)

const sections: LegalSection[] = [
  {
    title: 'Que dados recolhemos',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Dados da conta: nome, email e a tua password, guardada apenas em forma cifrada.</li>
        <li>Actividade na plataforma: oportunidades que guardas e informações incorrectas que reportas.</li>
        <li>Perfil para recomendações (só se o criares): país, cidade, formação, curso, áreas de interesse, competências, línguas, experiência e um resumo.</li>
        <li>CV em PDF (opcional): é lido no momento para preencher o perfil e não fica guardado.</li>
        <li>Recomendações: as vagas que te sugerimos, a razão de cada sugestão e as que dispensas.</li>
        <li>Dados técnicos: endereço IP e registos de acesso, usados para segurança e prevenção de abusos.</li>
      </ul>
    ),
  },
  {
    title: 'Para que os usamos',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Criar e gerir a tua conta e permitir que inicies sessão.</li>
        <li>Guardar as tuas oportunidades favoritas.</li>
        <li>Recomendar-te vagas de emprego todos os dias, se deres o teu consentimento no teu perfil.</li>
        <li>Enviar-te avisos no site e, se o activares, um resumo diário por email com novas vagas.</li>
        <li>Enviar emails necessários, como a verificação de email e a recuperação de password.</li>
        <li>Proteger a plataforma contra acessos indevidos e abusos.</li>
      </ul>
    ),
  },
  {
    title: 'Com quem partilhamos',
    body: (
      <>
        <p>Não vendemos os teus dados. Recorremos a prestadores de serviços que os tratam apenas por nossa conta: alojamento e rede (Cloudflare), envio de email (Resend), armazenamento de imagens (Supabase) e um prestador de serviços de inteligência artificial.</p>
        <p>Só enviamos dados ao prestador de inteligência artificial se deres consentimento para as recomendações: o teu CV, quando o envias para preencher o perfil, e os dados do perfil, sem o teu nome nem email, para os comparar com vagas. O prestador trata estes dados apenas por nossa conta e, segundo as suas condições contratuais, não os usa para treinar modelos e apaga-os após um período limitado.</p>
        <p>Também lemos vagas públicas em sites de emprego cujos termos o permitem, e mostramos sempre a ligação para o anúncio original.</p>
        <p>Alguns destes prestadores estão fora de Moçambique, pelo que os teus dados podem ser tratados noutros países.</p>
      </>
    ),
  },
  {
    title: 'Cookies',
    body: <p>Usamos apenas um cookie essencial, que mantém a tua sessão iniciada. Não usamos cookies de publicidade nem de análise.</p>,
  },
  {
    title: 'Durante quanto tempo guardamos',
    body: (
      <>
        <p>Guardamos os dados da conta enquanto ela estiver activa. Se desactivares a conta, ela deixa de estar acessível e apagamos o teu perfil e as recomendações num prazo de 24 horas; para pedires a eliminação definitiva dos restantes dados escreve-nos para {email}.</p>
        <p>O CV não é guardado. O perfil e as recomendações ficam até os apagares. Os registos de envio dos resumos por email são apagados após 90 dias.</p>
      </>
    ),
  },
  {
    title: 'Os teus direitos',
    body: (
      <p>
        Podes consultar e corrigir o teu nome na <Link to="/account" className="font-semibold text-brand hover:underline">página da tua conta</Link>, desactivar a conta a qualquer momento e pedir-nos o acesso, a correcção ou a eliminação dos teus dados através de {email}. No teu <Link to="/perfil" className="font-semibold text-brand hover:underline">perfil</Link> podes retirar o consentimento para as recomendações, desligar o resumo por email ou apagar o perfil e as recomendações. Cada email de resumo tem uma ligação para deixares de o receber.
      </p>
    ),
  },
  {
    title: 'Segurança',
    body: <p>Protegemos os teus dados com ligações cifradas, passwords cifradas e acesso restrito aos sistemas. Nenhum sistema é totalmente seguro, por isso usa uma password única.</p>,
  },
  {
    title: 'Menores',
    body: <p>A plataforma destina-se a pessoas com 16 anos ou mais. Se tiveres conhecimento de que um menor de 16 anos criou uma conta, contacta-nos.</p>,
  },
  {
    title: 'Alterações e contacto',
    body: <p>Podemos actualizar esta política; a data no topo indica a versão em vigor. Para qualquer questão sobre privacidade, escreve-nos para {email}.</p>,
  },
]

export function PrivacyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      updatedAt="5 de dezembro de 2026"
      intro="Esta política explica que dados pessoais o Oportunidades recolhe, porquê, e que controlo tens sobre eles."
      sections={sections}
    />
  )
}
