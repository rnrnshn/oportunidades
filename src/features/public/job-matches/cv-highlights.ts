const PROFESSIONAL_HEADING = /^(?:perfil profissional|resumo profissional|experiência profissional|experiência|percurso profissional|formação académica|formação|educação|competências|projectos|projetos|professional profile|professional summary|work experience|experience|education|skills|projects)\s*:?$/iu
const PERSONAL_HEADING = /^(?:dados pessoais|contactos?|referências|personal details|contacts?|references)\s*:?$/iu
const INLINE_PROFESSIONAL_HEADING = /^(?:perfil|experiência|formação|competências|projectos|projetos|summary|experience|education|skills|projects)\s*:\s*/iu
const CONTACT_LINE = /(?:@|https?:\/\/|www\.|\+\d[\d ()-]{7,}|\b(?:tel(?:efone)?|endereço|morada|nacionalidade|data de nascimento|estado civil|address|phone|nationality|date of birth)\s*:)/iu
const PROFESSIONAL_SIGNAL = /\b(?:experi[êe]ncia|compet[êe]ncias?|design|gest[ãa]o|desenvolvimento|lideran[çc]a|an[áa]lise|projectos?|projetos?|forma[çc][ãa]o|licenciatura|especializa[çc][ãa]o|t[ée]cnico|atendimento|software|processos?|dados|customer|development|management|design|analysis|projects?|degree|engineering|skills?)\b/iu

export function getCvHighlights(text: string): string[] {
  const primary: string[] = []
  const supporting: string[] = []
  let section: 'professional' | 'personal' | undefined

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^[\s•·–—-]+/, '').replace(/\s+/g, ' ').trim()
    if (PROFESSIONAL_HEADING.test(line)) {
      section = 'professional'
      continue
    }
    if (PERSONAL_HEADING.test(line)) {
      section = 'personal'
      continue
    }
    if (section === 'personal' || CONTACT_LINE.test(line)) continue

    const excerpt = line.replace(INLINE_PROFESSIONAL_HEADING, '')
    if (excerpt.length < 16 || excerpt.split(' ').length < 4) continue

    if (section === 'professional' || excerpt !== line) primary.push(excerpt)
    else if (PROFESSIONAL_SIGNAL.test(excerpt)) supporting.push(excerpt)
  }

  return [...new Set([...primary, ...supporting])].slice(0, 3).map((excerpt) => (
    excerpt.length > 150 ? `${excerpt.slice(0, 150).replace(/\s+\S*$/, '')}…` : excerpt
  ))
}
