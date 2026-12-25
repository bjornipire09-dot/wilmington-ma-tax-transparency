import { useState } from 'react'
import { HeadToHead } from '../components/TownComparison/HeadToHead'
import { METRICS, metricOptions, neighbors, type MetricId } from '../components/TownComparison/metrics'
import { TownBars } from '../components/TownComparison/TownBars'
import { TrendChart } from '../components/TownComparison/TrendChart'
import { Container, PageHeader, SectionHeading, Segmented, SourceLink } from '../components/ui'
import { FY, townData } from '../data'
import { useRoute } from '../lib/router'

const { years } = townData.meta

export default function Comparison() {
  const { params } = useRoute()
  const [selected, setSelected] = useState(() => neighbors.find((t) => t.id === params.get('town'))?.id ?? 'reading')
  const [metric, setMetric] = useState<MetricId>('residentialRateCents')
  const [trend, setTrend] = useState<MetricId>('residentialRateCents')
  const town = neighbors.find((t) => t.id === selected)!

  return (
    <Container>
      <PageHeader title="Wilmington and its neighbors">
        <p>A low tax rate does not always mean a low tax bill. The rate is applied to assessed value, and home values differ from town to town. Every figure here is for {FY} unless a chart says otherwise.</p>
      </PageHeader>

      <div data-reveal className="flex flex-wrap items-center gap-3 border-y border-line py-4">
        <span className="font-semibold">Compare Wilmington with</span>
        <Segmented label="Neighboring town" value={selected} onChange={setSelected} options={neighbors.map((t) => ({ value: t.id, label: t.name }))} />
      </div>

      <section data-reveal className="mt-10" aria-label={`Wilmington and ${town.name}`}>
        <h2 className="mb-3 text-heading">Wilmington and {town.name}</h2>
        <div key={town.id} className="swap"><HeadToHead town={town} /></div>
      </section>

      <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="six-towns">
        <SectionHeading id="six-towns" title={`Six communities, ${FY}`}><p>{METRICS[metric].describe}</p></SectionHeading>
        <div className="mt-5"><Segmented label="Measure" value={metric} onChange={setMetric} options={metricOptions} /></div>
        <div className="mt-6 max-w-[52rem]"><TownBars metric={metric} selected={selected} onSelect={setSelected} /></div>
      </section>

      <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="trend">
        <SectionHeading id="trend" title={`Six-year trend, FY${years[0]} to FY${years.at(-1)}`}>
          <p>Rates often fall when property values rise quickly, even while bills go up. Switch to the average bill to see the difference.</p>
        </SectionHeading>
        <div className="mt-5"><Segmented label="Trend measure" value={trend} onChange={setTrend} options={metricOptions} /></div>
        <div data-reveal="wipe" className="mt-6"><TrendChart metric={trend} selected={selected} /></div>
      </section>

      <section data-reveal className="mt-16 border-t border-line pt-12 leading-relaxed" aria-labelledby="compare-notes">
        <SectionHeading id="compare-notes" title="Reading these comparisons fairly" />
        <ul data-reveal="stagger" className="mt-4 max-w-text list-disc space-y-2 pl-5 text-muted">
          <li>All six communities are shown in the same fiscal year, from the same state reports: <SourceLink id="dlsRates">rates</SourceLink>, <SourceLink id="dlsBills">average bills</SourceLink>, <SourceLink id="dlsShift">CIP shifts</SourceLink>.</li>
          <li>Averages cover single-family homes only, not condominiums or multi-family homes. A few expensive homes can pull an average up.</li>
          <li>Towns offer different services and have different amounts of business property to share the cost, so a bill alone does not show value for money.</li>
          <li>Reading’s average bill is net of its means-tested senior exemption, which also adds a few cents to its residential rate.</li>
        </ul>
      </section>
    </Container>
  )
}
