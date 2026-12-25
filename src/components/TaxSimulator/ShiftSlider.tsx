import { useId } from 'react'
import { FY, townData, wilmington } from '../../data'
import type { Classification } from '../../calculations/taxClassification'

export const MIN_SHIFT = 1
export const MAX_SHIFT = wilmington.tax.maximumCipShift.value
export const OFFICIAL_SHIFT = wilmington.tax.cipShift.value

const reading = townData.towns.find((t) => t.id === 'reading')?.years[String(townData.meta.fiscalYear)]?.cipShift

const STOPS = [
  { value: 1, label: 'One rate for all' },
  ...(reading ? [{ value: Math.round(reading * 100) / 100, label: 'Reading’s shift' }] : []),
  { value: 1.5, label: 'Standard state cap' },
  { value: OFFICIAL_SHIFT, label: `Wilmington ${FY}` },
]

export function ShiftSlider({ shift, target, onChange, onJump, scenario }: { shift: number; target: number; onChange: (s: number) => void; onJump: (s: number) => void; scenario: Classification }) {
  const id = useId()
  const fill = ((shift - MIN_SHIFT) / (MAX_SHIFT - MIN_SHIFT)) * 100
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <label htmlFor={id} className="font-semibold">
          CIP shift
          <span className="block text-sm font-normal text-muted">How hard the levy leans on business property</span>
        </label>
        <p className="flex items-baseline gap-5">
          <span><span className="text-[2.25rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">{shift.toFixed(2)}</span></span>
          <span className="text-sm text-muted">Residential factor <span className="font-semibold text-ink tabular-nums">{scenario.residentialFactor.toFixed(6)}</span></span>
        </p>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-4"
        style={{ '--fill': `${fill}%` } as React.CSSProperties}
        min={MIN_SHIFT}
        max={MAX_SHIFT}
        step={0.01}
        value={shift}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`Shift ${shift.toFixed(2)}, residential factor ${scenario.residentialFactor.toFixed(4)}`}
      />
      <div className="mt-1 flex justify-between text-sm text-muted">
        <span>More on homeowners</span>
        <span className="text-right">More on businesses</span>
      </div>
      <div role="group" aria-label="Jump to a scenario" className="mt-4 flex flex-wrap gap-2">
        {STOPS.map((s) => (
          <button key={s.label} type="button" aria-pressed={target === s.value} onClick={() => onJump(s.value)} className="min-h-10 rounded-full border border-[#c5ccd4] px-3.5 text-sm transition duration-150 active:scale-[0.97] hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
            {s.label} <span className="opacity-70">{s.value.toFixed(2)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
