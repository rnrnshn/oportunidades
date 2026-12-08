const RECURRING_EMPLOYERS = [
  { name: 'Vodacom Moçambique', asset: 'vodacom.svg' },
  { name: 'Millennium bim', asset: 'millennium-bim-wordmark.svg' },
  { name: 'Movitel', asset: 'movitel.svg' },
  { name: 'Cervejas de Moçambique', asset: 'cdm-wordmark.png' },
  { name: 'Standard Bank', asset: 'standard-wordmark.svg' },
  { name: 'Absa Moçambique', asset: 'absa.svg' },
  { name: 'Cimentos de Moçambique', asset: 'cimentos-de-mocambique.png' },
  { name: 'TotalEnergies', asset: 'totalenergies.svg' },
] as const

const CATALOGUE_LOGOS = [
  { name: 'UX', asset: 'ux.png' },
  { name: 'Paytek', asset: 'paytek.png' },
  { name: 'Prodata', asset: 'prodata.svg' },
  { name: 'BCI', asset: 'bci.svg' },
] as const

function CompanyMark({ name, asset }: { name: string; asset: string }) {
  const ink = asset === 'standard-wordmark.svg' ? 'invert' : asset === 'cdm-wordmark.png' ? 'brightness-0 opacity-75' : ''
  return (
    <img
      src={`/recommendations/companies/${asset}`}
      alt={name}
      width={112}
      height={40}
      loading="lazy"
      className={`h-8 w-full object-contain grayscale sm:h-10 ${ink}`}
    />
  )
}

export function CompanyLogoStrip({ companyNames = [] }: { companyNames?: readonly string[] }) {
  const catalogueNames = new Set(companyNames.map((name) => name.trim().replace(/\s+/g, ' ').toLowerCase()))
  const catalogueCompanies = CATALOGUE_LOGOS.filter(({ name }) => catalogueNames.has(name.toLowerCase()))

  return (
    <>
      <section aria-labelledby="recruitment-history" className="mx-auto mt-10 max-w-5xl overflow-hidden text-center sm:mt-14">
        <h2 id="recruitment-history" className="text-balance text-base font-medium text-[#525252] sm:text-lg">Empresas que recrutam regularmente em Moçambique</h2>
        <ul className="mx-auto mt-5 grid max-w-3xl grid-cols-2 items-center gap-x-5 gap-y-7 px-2 py-3 sm:mt-7 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-8">
          {RECURRING_EMPLOYERS.map(({ name, asset }) => (
            <li key={name} className="mx-auto w-full max-w-24 sm:max-w-28">
              <CompanyMark name={name} asset={asset} />
            </li>
          ))}
        </ul>
      </section>
      {catalogueCompanies.length > 0 && (
        <section aria-labelledby="catalogue-companies" className="mx-auto mt-6 max-w-2xl text-center">
          <h2 id="catalogue-companies" className="text-sm font-semibold text-navy">Empresas com vagas no nosso catálogo</h2>
          <ul className="mt-2 flex flex-wrap justify-center gap-4">
            {catalogueCompanies.map(({ name, asset }) => (
              <li key={name} className="w-16 sm:w-24"><CompanyMark name={name} asset={asset} /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
