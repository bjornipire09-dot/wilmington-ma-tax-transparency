import { useEffect, useId, useRef, type FocusEvent } from 'react'
import { flushSync } from 'react-dom'
import { useProperty } from '../../lib/property'
import type { PropertyClass } from '../../types/finance'
import { useTyped } from '../../lib/motion'
import { integer } from '../../lib/format'

/** Assessed value input, shared by the receipt and the simulator. */
export function ValueField({ type, label, introDelay }: { type: PropertyClass; label: string; introDelay?: number }) {
  const id = useId()
  const p = useProperty()
  const error = p.error(type)
  const { text, skip } = useTyped(String(p.values[type]), introDelay !== undefined, introDelay ?? 0)

  // Leaving the page mid-edit counts as finishing, so the value is tidy on return.
  const finish = useRef(p.finishTyping)
  useEffect(() => { finish.current = p.finishTyping })
  useEffect(() => () => finish.current(type), [type])

  // Arriving mid-intro shows the whole value and selects it, so typing replaces it instead of adding to it.
  function endIntro(e: FocusEvent<HTMLInputElement>) {
    if (text === null) return
    flushSync(skip)
    e.target.select()
  }

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <div onPointerDown={skip} className={`mt-1.5 flex h-13 items-center rounded-lg border bg-paper transition-shadow duration-300 ${text !== null ? 'ring-4 ring-accent/20' : ''} focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 ${error ? 'border-danger' : 'border-[#8d99a6]'}`}>
        <span aria-hidden className="pl-3.5 text-lg text-muted">$</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="h-full w-full min-w-0 bg-transparent px-1.5 text-lg font-semibold outline-none"
          value={text !== null ? (text && integer(Number(text))) : p.drafts[type] ?? integer(p.values[type])}
          onFocus={endIntro}
          onChange={(e) => { skip(); p.typeValue(type, e.target.value) }}
          onBlur={() => p.finishTyping(type)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
