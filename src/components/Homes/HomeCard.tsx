import { Bookmark, BookmarkCheck, ExternalLink, ReceiptText } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { compareHome, zillowUrl, type Home } from '../../calculations/homes'
import { parseAssessedValue } from '../../calculations/propertyTax'
import { FY } from '../../data'
import { cents, dollars, integer, percent } from '../../lib/format'
import { homeTaxCents, type HomesData } from '../../lib/homes'
import { useProperty } from '../../lib/property'
import { href } from '../../lib/router'
import { MAX_SAVED, useSaved } from '../../lib/saved'
import { Roll } from '../Motion'
import { Button, TextLink } from '../ui'

export function HomeCard({ home, data }: { home: Home; data: HomesData }) {
  const p = useProperty()
  const saved = useSaved()
  const entry = saved.list.find((s) => s.id === home.id)
  const context = useMemo(() => compareHome(data.homes, home), [data, home])
  const tax = homeTaxCents(home)
  const facts = [home.kind, home.built && `built ${home.built}`, home.area && `${integer(home.area)} sq ft`].filter(Boolean).join(', ')

  return (
    <section aria-label={home.label} aria-live="polite" className="rounded-xl border border-line bg-paper p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-heading">{home.label}</h2>
          <p className="mt-1 text-muted">{facts}</p>
        </div>
        <Button onClick={() => saved.toggle(home.id)} aria-pressed={!!entry} disabled={!entry && saved.full}>
          {entry ? <BookmarkCheck size={18} aria-hidden className="pop text-residential" /> : <Bookmark size={18} aria-hidden />}{entry ? 'Saved' : 'Save'}
        </Button>
      </div>
      {!entry && saved.full && <p className="mt-2 text-sm text-muted">You can save up to {MAX_SAVED} homes. Remove one to save another.</p>}

      <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted">Assessed value on record ({data.valueYear})</dt>
          <dd className="mt-1 text-[2rem] leading-tight font-semibold tracking-[-0.03em]"><Roll>{dollars(home.value)}</Roll></dd>
          <dd className="mt-0.5 text-sm text-muted normal-nums">{home.land > 0 ? `${dollars(home.land)} land, ${dollars(home.value - home.land)} buildings` : 'Condominium, no separate land value'}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Estimated {FY} tax</dt>
          <dd className="mt-1 text-[2rem] leading-tight font-semibold tracking-[-0.03em]"><Roll>{cents(tax)}</Roll></dd>
          <dd className="mt-0.5 text-sm text-muted normal-nums">{cents(Math.round(tax / 12))} a month, {cents(Math.round(tax / 365))} a day</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        This is the {FY} rate applied to the {data.valueYear} value, the latest the state has released for single properties. The average single-family value rose 1.4% for {FY}. For the exact figure, see your bill or the <TextLink href="https://gis.vgsi.com/wilmingtonma/">assessors’ online database</TextLink>.
      </p>

      <Button variant="primary" className="mt-5 w-full sm:w-auto" onClick={() => { p.useAddress(home.taxClass, home.value, home.label); window.location.hash = href('receipt') }}>
        <ReceiptText size={18} aria-hidden /> Make this home’s receipt
      </Button>

      {home.taxClass === 'residential' && <Market key={home.id} home={home} entry={entry?.estimate ?? null} saved={!!entry} onEstimate={(n) => saved.setEstimate(home.id, n)} valueYear={data.valueYear} />}

      <div className="mt-7 border-t border-line pt-6">
        <h3 className="text-subheading">How it compares</h3>
        {home.taxClass === 'residential' && <p className="mt-1 text-sm text-muted">Homes in Wilmington by assessed value, with this one in blue</p>}
        {home.taxClass === 'residential' && <Spread home={home} data={data} />}
        <ul className="mt-4 space-y-3 leading-relaxed">
          <li>Assessed higher than <strong className="font-semibold">{percent(context.above, 0)}</strong> of the {integer(context.sameKind)} properties of this kind in Wilmington.</li>
          {context.similar && (
            <li>
              {integer(context.similar.count)} similar {home.taxClass === 'residential' ? 'homes' : 'properties'} ({integer(context.similar.minArea)} to {integer(context.similar.maxArea)} sq ft, built within 15 years of this one) have a middle value of <strong className="font-semibold">{dollars(context.similar.median)}</strong>. This one is{' '}
              {Math.abs(context.similar.difference) < 0.005 ? 'about the same' : <><strong className="font-semibold">{percent(Math.abs(context.similar.difference), 0)} {context.similar.difference > 0 ? 'higher' : 'lower'}</strong></>}.
            </li>
          )}
          {context.street && <li>The middle value for {context.street.count === 1 ? 'the other home' : `${context.street.count} others`} of this kind on {home.street} is <strong className="font-semibold">{dollars(context.street.median)}</strong>.</li>}
        </ul>
        {context.similar && context.similar.difference > 0.1 && (
          <p className="mt-4 rounded-lg bg-canvas p-4 text-sm leading-relaxed">A higher value can have good reasons, such as lot size, condition, location or renovations, which this comparison cannot see. If it still looks wrong to you, <TextLink href={href('relief', { section: 'abatement' })}>you can ask for an abatement</TextLink>.</p>
        )}
      </div>
    </section>
  )
}

function Market({ home, entry, saved, onEstimate, valueYear }: { home: Home; entry: number | null; saved: boolean; onEstimate: (n: number | null) => void; valueYear: string }) {
  const id = useId()
  const [text, setText] = useState(entry ? integer(entry) : '')
  const parsed = text.trim() ? parseAssessedValue(text) : null
  const estimate = parsed?.ok ? parsed.value : null
  return (
    <div className="mt-7 border-t border-line pt-6">
      <h3 className="text-subheading">What could it sell for?</h3>
      <p className="mt-2 leading-relaxed text-muted">The assessed value sets the tax, but it is not today’s price. {valueYear} values reflect the market on January 1, 2025. Zillow has a current estimate for most homes, often with photos and past sales.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <a href={zillowUrl(home)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#c5ccd4] bg-paper px-4 text-ui font-semibold transition duration-150 hover:border-ink active:scale-[0.98]">
          See it on Zillow <ExternalLink size={17} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
        </a>
        <div className="grow basis-48">
          <label htmlFor={id} className="block text-sm font-semibold">Zillow’s estimate, if you want to compare</label>
          <div className="mt-1.5 flex h-12 items-center rounded-lg border border-[#8d99a6] focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1">
            <span aria-hidden className="pl-3 text-muted">$</span>
            <input id={id} type="text" inputMode="numeric" autoComplete="off" className="h-full w-full min-w-0 bg-transparent px-1.5 font-semibold outline-none" value={text}
              aria-invalid={parsed && !parsed.ok ? true : undefined}
              onChange={(e) => { setText(e.target.value); const n = parseAssessedValue(e.target.value); if (saved) onEstimate(n.ok ? n.value : null) }}
              onBlur={() => estimate && setText(integer(estimate))} />
          </div>
        </div>
      </div>
      <div role="status">
        {parsed && !parsed.ok && <p className="mt-2 text-sm font-medium text-danger">{parsed.error}</p>}
        {estimate && (
          <p className="swap mt-3 leading-relaxed">
            The town’s value is <strong className="font-semibold">{percent(home.value / estimate, 0)}</strong> of that estimate{home.value > estimate ? ', so the town values it higher than Zillow does' : ''}. {home.value <= estimate ? 'Some gap is normal, because the two are set at different times.' : 'Zillow’s estimate is computed, not an appraisal, so treat it as a clue rather than proof.'}
          </p>
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">Opening the link tells Zillow which home you looked at. This site has no connection to Zillow and does not receive its data.</p>
    </div>
  )
}

const BINS = 28
const LOW = 300_000
const HIGH = 1_400_000

/** Where this home falls among all homes in town. */
function Spread({ home, data }: { home: Home; data: HomesData }) {
  const bins = useMemo(() => {
    const b = new Array<number>(BINS).fill(0)
    for (const h of data.homes) if (h.taxClass === 'residential') b[bin(h.value)]++
    return b
  }, [data])
  const top = Math.max(...bins)
  const mine = bin(home.value)
  return (
    <div className="mt-4">
      <div className="flex h-24 items-end gap-0.5" role="img" aria-label={`Chart of assessed values for all homes in Wilmington. ${home.label} is in the group around ${dollars(home.value)}.`}>
        {bins.map((n, i) => <span key={i} className={`grow rounded-t-sm transition-[height,background-color] duration-500 ease-out-soft ${i === mine ? 'bg-accent' : 'bg-context/60'}`} style={{ height: `${Math.max(3, (n / top) * 100)}%` }} />)}
      </div>
      <div className="mt-1 flex justify-between text-sm text-muted"><span>$300k or less</span><span>$1.4M or more</span></div>
    </div>
  )
}
function bin(value: number) {
  return Math.min(BINS - 1, Math.max(0, Math.floor(((value - LOW) / (HIGH - LOW)) * BINS)))
}
