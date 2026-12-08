import { expect, it } from 'vitest'
import { getCvHighlights } from './cv-highlights'

it('uses professional CV excerpts and skips personal details and contact lines', () => {
  const cv = [
    'Dados pessoais',
    'Nacionalidade: Exemplo para este teste',
    'Experiência profissional',
    '• Apoio técnico aos utilizadores e manutenção de equipamentos.',
    'Consultas de clientes em contactos@example.com',
    'Competências',
    '• Organização e validação de dados em folhas de cálculo.',
    'Referências',
    'Disponíveis mediante pedido para processos de selecção.',
  ].join('\n')

  expect(getCvHighlights(cv)).toEqual([
    'Apoio técnico aos utilizadores e manutenção de equipamentos.',
    'Organização e validação de dados em folhas de cálculo.',
  ])
})
