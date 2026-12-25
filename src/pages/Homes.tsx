import { useMemo, useRef } from 'react'
import { AddressSearch } from '../components/Homes/AddressSearch'
import { HomeCard } from '../components/Homes/HomeCard'
import { HomeMap } from '../components/Homes/HomeMap'
import { PrivacyNote } from '../components/Homes/PrivacyNote'
import { SavedHomes } from '../components/Homes/SavedHomes'
import { Button, Container, PageHeader, SectionHeading, SourceLink, TextLink } from '../components/ui'
import type { Home } from '../calculations/homes'
import { FY } from '../data'
import { integer } from '../lib/format'
import { useOpenReceipt } from '../lib/property'
import { useHomes } from '../lib/homes'
import { href, useRoute } from '../lib/router'
import { useSaved } from '../lib/saved'

export default function Homes() {
  const { params } = useRoute()
  const { data, failed } = useHomes()
  const { list } = useSaved()
  const saved = useMemo(() => list.map((s) => s.id), [list])
  const result = useRef<HTMLDivElement>(null)
  const id = params.get('home')
  const home = (id && data?.byId.get(id)) || null

  const openReceipt = useOpenReceipt()

  function details(h: Home) {
    window.location.hash = href('homes', { home: h.id })
    // On small screens the details sit under the map.
    if (window.matchMedia('(max-width: 1023px)').matches) requestAnimationFrame(() => result.current?.scrollIntoView({ block: 'start' }))
  }
  function surprise() {
    if (!data) return
    const homes = data.homes.filter((h) => h.taxClass === 'residential')
    details(homes[Math.floor(Math.random() * homes.length)])
  }

  return (
    <Container>
      <PageHeader title="Find a home">
        <p>Search for your address or tap your house on the map, and your {FY} receipt opens with its assessed value filled in.</p>
      </PageHeader>
      <div className="form-enter max-w-text space-y-3">
        <div className="relative z-20"><AddressSearch label="Street address" onSelect={openReceipt} large /></div>
        <PrivacyNote />
      </div>

      {failed && <p role="alert" className="mt-8 font-medium text-danger">The property records could not be loaded. Check your connection and reload the page.</p>}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1fr] lg:gap-8">
        <div className="on-dark flex h-[34rem] flex-col overflow-hidden rounded-xl lg:sticky lg:top-24 lg:h-[min(46rem,calc(100vh-8rem))]">
          {data ? <HomeMap data={data} selected={home} saved={saved} onSelect={openReceipt} className="flex h-full flex-col" /> : <p className="m-auto text-muted">{failed ? 'Map not available' : 'Loading the map…'}</p>}
        </div>
        <div ref={result} id="home-details" className="scroll-mt-20">
          {data && home ? <div key={home.id} className="swap"><HomeCard home={home} data={data} /></div> : (
            <div className="rounded-xl border border-line p-6 sm:p-8">
              <h2 className="text-heading">{id && data ? 'That address is not in the records' : 'Every point is a home'}</h2>
              <p className="mt-3 leading-relaxed text-muted">{id && data ? 'The link may be old. Search for the street above, or pick a point on the map.' : `The map shows ${data ? integer(data.homes.filter((h) => h.taxClass === 'residential').length) : 'thousands of'} Wilmington homes, brighter where values are higher. Pick yours to open its receipt. From there you can compare it with similar homes, save it, or see it on Zillow.`}</p>
              <Button className="mt-5" onClick={surprise} disabled={!data}>Show me a random home</Button>
            </div>
          )}
        </div>
      </div>

      {data && <SavedHomes data={data} />}

      <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="records">
        <SectionHeading id="records" title="About these records" />
        <ul className="mt-4 max-w-text list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>Values come from the assessors’ records that Wilmington supplies to the state, published by <SourceLink id="massgisParcels">MassGIS</SourceLink>. They are public. Owner names and sale records are left out of this site.</li>
          <li>The state labels the file FY2025, but its average single-family value and residential total match the official FY2026 figures to within 0.1%, so they are shown here as FY2026. On December 25, 2026 the town’s <TextLink href="https://gis.vgsi.com/wilmingtonma/">own database</TextLink> also still showed FY2026, and a sample of 15 homes matched exactly.</li>
          <li>Vacant land, public property and anything without a street number are not included. A few addresses have more than one record, and each is listed.</li>
          <li>Building area and year built are as recorded and can be out of date. Some condominiums have price limits in their deeds, so their assessed value can be well below market estimates.</li>
          <li>Comparisons use size, age and type only. They are not an appraisal.</li>
        </ul>
      </section>
    </Container>
  )
}
