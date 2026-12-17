import { Link } from '@tanstack/react-router'

import { CONTACT_EMAIL, DASHBOARD_ACCOUNT_URL, LEGAL_OPERATOR_ADDRESS, LEGAL_OPERATOR_NAME } from '@/lib/site'

import { LegalPage, legalLinkClass, type LegalSection } from './LegalPage'

const email = <a href={`mailto:${CONTACT_EMAIL}`} className={legalLinkClass}>{CONTACT_EMAIL}</a>
const profile = <Link to="/oportunidades-para-ti" className={legalLinkClass}>Oportunidades para ti</Link>

const sections: LegalSection[] = [
  {
    title: 'Quem trata os teus dados',
    body: <p>{LEGAL_OPERATOR_NAME && <>A plataforma Oportunidades é operada por {LEGAL_OPERATOR_NAME}{LEGAL_OPERATOR_ADDRESS && <>, com endereço em {LEGAL_OPERATOR_ADDRESS}</>}. </>}Para questões ou reclamações sobre dados pessoais, contacta o responsável pela privacidade através de {email}.</p>,
  },
  {
    title: 'Que dados usamos e para quê',
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Conta e segurança.</strong> Usamos o teu nome e email para gerir a conta e enviar mensagens de serviço. Guardamos um código derivado da tua palavra-passe para a verificar. Podemos registar o endereço IP e dados técnicos para gerir acessos e investigar abusos. Usamos o Cloudflare Web Analytics para medir o desempenho das páginas.</li>
        <li><strong>Oportunidades e apoio.</strong> Usamos as oportunidades que guardas, os erros que reportas e os dados que nos envias quando pedes ajuda para responder ao teu pedido.</li>
        <li><strong>Mentoria.</strong> Quando pedes uma sessão, te inscreves numa actividade ou te candidatas a mentor, usamos os dados de contacto e a informação que envias para gerir o pedido. O contacto e os detalhes da sessão podem ser comunicados a quem a organiza.</li>
        <li><strong>Comunicações opcionais.</strong> Quando te inscreves na newsletter, usamos o nome e o email para gerir a inscrição. Só pedimos o número de telefone se também escolheres receber novidades por WhatsApp. Podes deixar de receber comunicações em qualquer momento.</li>
      </ul>
    ),
  },
  {
    title: 'Perfil, CV e recomendações',
    body: (
      <>
        <p>Com a tua autorização, comparamos o teu perfil com vagas para te sugerir oportunidades e explicar a recomendação. Usamos dados como localização, formação, competências, línguas e experiência. As recomendações ajudam-te a decidir onde te candidatar. A instituição que publica a vaga decide quem passa no processo de selecção.</p>
        <p>Podes preencher o perfil sem carregar um ficheiro. Se escolheres importar um PDF, o serviço de leitura do CV usa o ficheiro para preencher um rascunho que podes rever. A API lê o ficheiro durante a operação e guarda os dados do perfil que confirmas. Evita incluir documentos de identificação, contactos de referências e outros dados desnecessários no CV.</p>
        <p>Registamos pesquisas e acções como abrir, guardar ou dispensar recomendações, para gerir funcionalidades e avaliar a sua utilização. Também registamos a versão e a data das autorizações que nos dás. A autorização relativa a empresas parceiras é opcional e pode ser retirada na secção de privacidade do perfil.</p>
      </>
    ),
  },
  {
    title: 'Com quem partilhamos os dados',
    body: (
      <>
        <p>Usamos serviços de alojamento, segurança, armazenamento e envio de mensagens para prestar o serviço. A leitura do CV e a comparação de perfis com vagas podem recorrer a um prestador de inteligência artificial. Alguns prestadores podem tratar dados fora de Moçambique.</p>
        <p>Se a pesquisa de candidatos por empresas parceiras estiver disponível, só será possível mostrar o teu perfil a parceiros abrangidos pela autorização específica que deres. Quando te candidatas num site externo ou usas ferramentas externas de comunicação, aplica-se também a política desse serviço.</p>
      </>
    ),
  },
  {
    title: 'Durante quanto tempo guardamos os dados',
    body: (
      <>
        <p>Guardamos os dados de conta e de perfil enquanto forem necessários para disponibilizar as funcionalidades que usas. Se apagares o perfil de recomendações, podes continuar a usar a conta e as oportunidades guardadas. Desactivar a conta termina o acesso. Para pedir a eliminação dos restantes dados, escreve para {email}.</p>
        <p>O prazo depende do tipo de dado e da respectiva finalidade. Certos registos de segurança, consentimento e cancelamento de comunicações podem ser conservados para cumprir obrigações legais, resolver reclamações ou respeitar a tua opção de não voltar a receber mensagens.</p>
      </>
    ),
  },
  {
    id: 'pedidos-de-privacidade',
    title: 'Como consultar, corrigir ou apagar dados',
    body: (
      <>
        <p>Podes actualizar os teus dados na <a href={DASHBOARD_ACCOUNT_URL} className={legalLinkClass}>página da conta</a>. Em {profile}, podes corrigir ou apagar o perfil e retirar as autorizações para recomendações e empresas parceiras.</p>
        <p>Para pedir acesso, correcção, eliminação ou cancelamento de comunicações, escreve para {email} e indica o que precisas. Para proteger a tua conta, podemos pedir-te que confirmes a identidade. Evita enviar a palavra-passe, o CV ou um documento de identificação no primeiro contacto.</p>
      </>
    ),
  },
  {
    title: 'Cookies e dados técnicos',
    body: <p>Consulta a <Link to="/cookies" className={legalLinkClass}>Política de Cookies</Link> para saberes como funciona o cookie de sessão e quais as preferências guardadas no navegador.</p>,
  },
  {
    title: 'Utilização por menores',
    body: <p>A idade mínima para criar conta é de 16 anos. Entre os 16 e os 17 anos, deves ter autorização do teu encarregado de educação. Se souberes que alguém com menos de 16 anos criou uma conta, escreve para {email}.</p>,
  },
]

export function PrivacyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      updatedAt="15 de dezembro de 2026"
      intro="Explicamos que dados pessoais usamos em cada funcionalidade e como podes gerir os teus dados e as tuas autorizações."
      sections={sections}
    />
  )
}
