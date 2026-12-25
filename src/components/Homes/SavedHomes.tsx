import { Trash2, X } from 'lucide-react'
import { FY } from '../../data'
import { cents, dollars, percent } from '../../lib/format'
import { homeTaxCents, type HomesData } from '../../lib/homes'
import { href } from '../../lib/router'
import { useSaved } from '../../lib/saved'
import { Button, SectionHeading } from '../ui'
import { PrivacyNote } from './PrivacyNote'

export function SavedHomes({ data }: { data: HomesData }) {
  const { list, toggle, clear } = useSaved()
  const rows = list.flatMap((s) => { const home = data.byId.get(s.id); return home ? [{ home, estimate: s.estimate, tax: homeTaxCents(home) }] : [] })
  const highest = Math.max(1, ...rows.map((r) => r.tax))
  return (
    <section className="mt-16 border-t border-line pt-12" aria-labelledby="saved">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="saved" title="Saved homes"><p>Compare what different homes would cost in property tax.</p></SectionHeading>
        {list.length > 0 && <Button onClick={clear}><Trash2 size={17} aria-hidden /> Clear saved homes</Button>}
      </div>
      <div className="mt-4 max-w-text"><PrivacyNote saved /></div>
      {rows.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-[#aab4c0] px-5 py-8 text-center text-muted">Search for a home, then choose Save to start a comparison.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {rows.map(({ home, estimate, tax }) => (
            <li key={home.id} className="swap grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[1.3fr_1fr_1fr_auto]">
              <div>
                <a href={href('homes', { home: home.id })} className="font-semibold underline decoration-context underline-offset-[3px] hover:decoration-ink">{home.label}</a>
                <p className="text-sm text-muted">{home.kind}{home.built ? `, ${home.built}` : ''}</p>
              </div>
              <button type="button" aria-label={`Remove ${home.label}`} onClick={() => toggle(home.id)} className="grid size-10 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink active:scale-95 sm:order-last"><X size={18} aria-hidden /></button>
              <p><span className="font-semibold tabular-nums">{dollars(home.value)}</span><span className="block text-sm text-muted">{estimate ? `${percent(home.value / estimate, 0)} of your ${dollars(estimate)} estimate` : 'assessed value'}</span></p>
              <div>
                <p><span className="font-semibold tabular-nums">{cents(tax)}</span> <span className="text-sm text-muted">{FY} tax</span></p>
                <div aria-hidden className="mt-1.5 h-2 rounded-r-sm bg-canvas"><div className={`h-full rounded-r-sm transition-[width] duration-500 ease-out-soft ${home.taxClass === 'residential' ? 'bg-residential' : 'bg-commercial'}`} style={{ width: `${(tax / highest) * 100}%` }} /></div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
