
import { Link } from '@tanstack/react-router'

import { CONTACT_EMAIL, DASHBOARD_ACCOUNT_URL } from '@/lib/site'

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
        <li>Recomendações: as vagas e as empresas que te sugerimos, a razão de cada sugestão e as que dispensas.</li>
        <li>Utilização das recomendações: quando pesquisas e que vagas abres, guardas ou usas para te candidatares. Registamos isto nós próprios, ligado à tua conta, sem ferramentas de análise de terceiros.</li>
        <li>Os teus consentimentos: se e quando aceitaste as condições das recomendações e, se escolheres, a autorização para empresas parceiras.</li>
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
        <li>Recomendar-te vagas de emprego e empresas que têm publicado vagas na tua área, quando as pedires no site, se aceitares as condições das recomendações.</li>
        <li>Perceber como as recomendações são usadas, para as melhorar e para mostrar às entidades que publicam vagas números agregados sobre elas (por exemplo, quantas pessoas abriram uma vaga), sem identificar ninguém.</li>
        <li>Só se o autorizares (é opcional): permitir que empresas parceiras do Oportunidades vejam o teu perfil, o encontrem quando procuram candidatos e te contactem sobre oportunidades.</li>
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
        <p>Só partilhamos o teu perfil com empresas parceiras se o autorizares; sem essa autorização, elas recebem apenas números agregados, sem dados que te identifiquem.</p>
        <p>Também lemos vagas públicas em sites de emprego e mostramos sempre a ligação para o anúncio original.</p>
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
        <p>O CV não é guardado. O perfil, as recomendações e o registo da sua utilização ficam até os apagares ou desactivares a conta.</p>
      </>
    ),
  },
  {
    title: 'Os teus direitos',
    body: (
      <p>
        Podes consultar e corrigir o teu nome na <a href={DASHBOARD_ACCOUNT_URL} className="font-semibold text-brand hover:underline">página da tua conta</a>, desactivar a conta a qualquer momento e pedir-nos o acesso, a correcção ou a eliminação dos teus dados através de {email}. No teu <Link to="/vagas-para-ti" className="font-semibold text-brand hover:underline">perfil</Link> podes retirar o consentimento para as recomendações, retirar a autorização para empresas parceiras ou apagar o perfil e as recomendações.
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
      updatedAt="6 de dezembro de 2026"
      intro="Esta política explica que dados pessoais o Oportunidades recolhe, porquê, e que controlo tens sobre eles."
      sections={sections}
    />
  )
}
