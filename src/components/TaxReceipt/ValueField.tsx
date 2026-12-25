import { useId } from 'react'
import { useProperty } from '../../lib/property'
import type { PropertyClass } from '../../types/finance'
import { integer } from '../../lib/format'

/** Assessed value input, shared by the receipt and the simulator. */
export function ValueField({ type, label }: { type: PropertyClass; label: string }) {
  const id = useId()
  const p = useProperty()
  const error = p.error(type)
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <div className={`mt-1.5 flex h-13 items-center rounded-lg border bg-paper focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 ${error ? 'border-danger' : 'border-[#8d99a6]'}`}>
        <span aria-hidden className="pl-3.5 text-lg text-muted">$</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="h-full w-full min-w-0 bg-transparent px-1.5 text-lg font-semibold outline-none"
          value={p.drafts[type] ?? integer(p.values[type])}
          onChange={(e) => p.typeValue(type, e.target.value)}
          onBlur={() => p.finishTyping(type)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
