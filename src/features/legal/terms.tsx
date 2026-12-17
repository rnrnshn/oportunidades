import { Link } from '@tanstack/react-router'

import { CONTACT_EMAIL, LEGAL_OPERATOR_ADDRESS, LEGAL_OPERATOR_NAME } from '@/lib/site'

import { LegalPage, legalLinkClass, type LegalSection } from './LegalPage'

const sections: LegalSection[] = [
  {
    title: 'Aceitação',
    body: <p>Estes Termos aplicam-se à utilização da plataforma Oportunidades. Ao criares uma conta, pedimos-te que aceites os Termos. A <Link to="/privacidade" className={legalLinkClass}>Política de Privacidade</Link> explica como tratamos os dados pessoais.</p>,
  },
  {
    title: 'O serviço',
    body: (
      <>
        <p>O Oportunidades reúne informação sobre bolsas de estudo, universidades, cursos, estágios, empregos e outras oportunidades, publicada pela nossa equipa e por parceiros.</p>
        <p>Não somos a entidade que concede as bolsas nem que contrata. As candidaturas são feitas directamente junto de cada instituição, nos termos por ela definidos.</p>
      </>
    ),
  },
  {
    title: 'Recomendações e mentoria',
    body: <p>As recomendações ajudam-te a descobrir vagas. A Oportunidades não envia uma candidatura por ti através da pesquisa por CV e não decide quem é contratado. Os pedidos de mentoria dependem da disponibilidade das pessoas que dão as sessões.</p>,
  },
  {
    title: 'A tua conta',
    body: (
      <>
        <p>Para usares funcionalidades como guardar oportunidades precisas de uma conta. Deves fornecer informação verdadeira, manter a tua password em segurança e avisar-nos se suspeitares de utilização não autorizada.</p>
        <p>Deves ter pelo menos 16 anos. Se tiveres menos de 18 anos, confirma que tens autorização do teu encarregado de educação.</p>
      </>
    ),
  },
  {
    title: 'Utilização aceitável',
    body: <p>Não podes utilizar a plataforma para publicar informação falsa ou enganosa, fazer-te passar por outra pessoa, recolher dados de outros utilizadores, sobrecarregar ou tentar aceder sem autorização aos nossos sistemas, nem para qualquer fim ilegal.</p>,
  },
  {
    title: 'Exactidão da informação',
    body: <p>Esforçamo-nos por manter a informação correcta e actualizada, mas prazos, valores e requisitos podem mudar sem aviso. Confirma sempre os detalhes junto da instituição antes de te candidatares. Se encontrares um erro, usa a opção "Reportar informação incorrecta".</p>,
  },
  {
    title: 'Ligações externas',
    body: <p>A plataforma inclui ligações para sites de terceiros, como páginas de candidatura. Não controlamos esses sites e não somos responsáveis pelo seu conteúdo nem pelas suas práticas.</p>,
  },
  {
    title: 'Propriedade intelectual',
    body: <p>O nome, a marca, o design e o conteúdo original do Oportunidades pertencem-nos ou aos respectivos titulares. Não os podes copiar ou reutilizar para fins comerciais sem autorização.</p>,
  },
  {
    title: 'Suspensão e desactivação',
    body: <p>Podes desactivar a tua conta a qualquer momento na página da tua conta. Podemos suspender ou encerrar contas que violem estes Termos.</p>,
  },
  {
    title: 'Limitação de responsabilidade',
    body: <p>Confirma os requisitos junto da instituição responsável pela oportunidade. Estes Termos não limitam os teus direitos obrigatórios, incluindo os direitos do consumidor que sejam aplicáveis.</p>,
  },
  {
    title: 'Alterações a estes Termos',
    body: <p>Podemos actualizar estes Termos. Quando as alterações forem relevantes, avisaremos na plataforma ou por email. A data no topo indica a versão em vigor.</p>,
  },
  {
    title: 'Lei aplicável',
    body: <p>Estes Termos regem-se pela lei da República de Moçambique.</p>,
  },
  {
    title: 'Contacto',
    body: <p>{LEGAL_OPERATOR_NAME && <>A plataforma é operada por {LEGAL_OPERATOR_NAME}{LEGAL_OPERATOR_ADDRESS && <>, com endereço em {LEGAL_OPERATOR_ADDRESS}</>}. </>}Para apoio ou reclamações, escreve para <a href={`mailto:${CONTACT_EMAIL}`} className={legalLinkClass}>{CONTACT_EMAIL}</a>.</p>,
  },
]

export function TermsPage() {
  return (
    <LegalPage
      title="Termos de Utilização"
      updatedAt="15 de dezembro de 2026"
      intro="Estes termos explicam as regras de utilização do Oportunidades. Lê-os com atenção antes de criares a tua conta."
      sections={sections}
    />
  )
}
