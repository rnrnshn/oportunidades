import { describe, expect, it } from 'vitest'

import type { Opportunity } from './types'
import { filterWorkCatalogue, validateWorkSearch, workListingSeo } from './work-search'

const job: Opportunity = {
  id: '1',
  slug: 'analista',
  title: 'Analista de operações',
  entityName: 'Horizonte',
  type: 'emprego',
  deadline: '2030-01-10',
  location: 'Cidade de Maputo',
  country: 'Moçambique',
  area: 'Logística',
  workMode: 'Híbrido',
  isRemote: false,
  degreeLevel: undefined,
}

describe('pesquisa de empregos e estágios', () => {
  it('combina título ou área sem acentos com localização e modalidade', () => {
    const search = validateWorkSearch({ q: ' Logistica ', local: 'Mocambique', modalidade: ['Híbrido', 'Híbrido'] })
    expect(search.modalidade).toEqual(['Híbrido'])
    expect(filterWorkCatalogue([job, { ...job, id: '2', workMode: 'Presencial' }], search)).toEqual([job])
  })

  it('mantém a paginação do catálogo indexável e exclui combinações de filtros', () => {
    expect(workListingSeo(validateWorkSearch({ pagina: '2' }), '/empregos'))
      .toEqual({ noIndex: false, path: '/empregos?pagina=2' })
    expect(workListingSeo(validateWorkSearch({ pagina: 2, local: 'Maputo' }), '/empregos'))
      .toEqual({ noIndex: true, path: '/empregos' })
    expect(validateWorkSearch({ pagina: '-5', q: {}, modalidade: [null] })).toMatchObject({
      pagina: undefined, q: undefined, modalidade: undefined,
    })
  })
})
