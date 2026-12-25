import { ChevronRight } from 'lucide-react'
import { FY, wilmington } from '../../data'
import { millions, percent } from '../../lib/format'
import { useSeen } from '../../lib/motion'
import type { BudgetCategory } from '../../types/finance'

const { categories } = wilmington.budget
const total = wilmington.budget.total.value
export const ranked: BudgetCategory[] = [...categories].sort((a, b) => b.amounts[FY] - a.amounts[FY])
const largest = ranked[0].amounts[FY]

/** Ranked bars. Each row is a control: a button on the budget page, a link on the overview. */
export function BudgetBars({ items = ranked, selected, onSelect, linkTo }: { items?: BudgetCategory[]; selected?: string; onSelect?: (id: string) => void; linkTo?: (id: string) => string }) {
  const { ref, seen } = useSeen<HTMLUListElement>()
  return (
    <ul ref={ref} data-grown={seen} data-reveal="stagger" className="bars -mx-3">
      {items.map((c, i) => {
        const active = selected === c.id
        const inner = (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span className={`text-ui ${active ? 'font-semibold' : 'font-medium'}`}>{c.label}</span>
              <span className="flex shrink-0 items-baseline gap-3">
                <span className="font-semibold">{millions(c.amounts[FY])}</span>
                <span className="w-12 text-right text-sm text-muted">{percent(c.amounts[FY] / total)}</span>
                <ChevronRight size={16} aria-hidden className={`self-center transition-transform duration-150 group-hover:translate-x-0.5 ${active ? 'text-ink' : 'text-context'}`} />
              </span>
            </span>
            <span aria-hidden className="mt-1.5 mr-7 block h-2 rounded-r-sm bg-canvas">
              <span className={`bar block h-full rounded-r-sm ${active ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${(c.amounts[FY] / largest) * 100}%`, transitionDelay: seen ? `${i * 25}ms, 0ms` : undefined }} />
            </span>
          </>
        )
        const cls = `group block w-full rounded-lg px-3 py-2.5 text-left transition-colors ${active ? 'bg-accent-soft' : 'hover:bg-canvas'}`
        return (
          <li key={c.id}>
            {linkTo ? <a href={linkTo(c.id)} className={cls}>{inner}</a> : (
              <button type="button" aria-pressed={active} onClick={() => onSelect?.(c.id)} className={cls}>{inner}</button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
