import { Search } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { searchHomes, type Home } from '../../calculations/homes'
import { dollars } from '../../lib/format'
import { loadHomes, useHomes } from '../../lib/homes'

/** Type-ahead over the records that ship with the site, so nothing typed here leaves the browser. */
export function AddressSearch({ label, onSelect, large = false }: { label: string; onSelect: (h: Home) => void; large?: boolean }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [wanted, setWanted] = useState(false)
  const { data, failed } = useHomes(wanted)
  const input = useRef<HTMLInputElement>(null)
  const { matches, corrected } = useMemo(() => (data ? searchHomes(data.homes, query) : { matches: [], corrected: false }), [data, query])
  const typed = query.trim().length > 1
  const show = open && typed

  function choose(h: Home) {
    setQuery(h.label)
    setOpen(false)
    setActive(-1)
    onSelect(h)
  }

  return (
    <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">Select your address, then press Enter on your keyboard.</p>
      <div className={`mt-1.5 flex items-center rounded-lg border border-[#8d99a6] bg-paper focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 ${large ? 'h-15' : 'h-13'}`}>
        <Search size={20} aria-hidden className="ml-3.5 shrink-0 text-muted" />
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={show && matches.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-describedby={`${id}-hint`}
          aria-activedescendant={active >= 0 && show ? `${id}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Number and street"
          className="h-full w-full min-w-0 bg-transparent px-2.5 text-lg outline-none placeholder:text-muted/70"
          value={query}
          onFocus={() => { setWanted(true); void loadHomes().catch(() => {}); setOpen(true) }}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1) }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
            else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setOpen(true)
              if (matches.length) setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % matches.length : (a <= 0 ? matches.length : a) - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              if (show && matches.length) choose(matches[Math.max(0, active)])
            }
          }}
        />
      </div>
      {show && (
        <div className="menu-enter absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg border border-line bg-paper text-ink shadow-xl">
          <p role="status" className={matches.length && !corrected ? 'sr-only' : 'px-3.5 py-3 text-sm text-muted'}>
            {failed ? 'The address list could not be loaded. Check your connection and reload the page.'
              : !data ? 'Loading addresses…'
              : corrected ? 'No exact match. Did you mean:'
              : matches.length ? `${matches.length} ${matches.length === 1 ? 'address' : 'addresses'} found`
              : 'No Wilmington, MA address matches that. Try just the street name.'}
          </p>
          <ul id={`${id}-list`} role="listbox" aria-label="Matching addresses">
            {matches.map((h, i) => (
              <li
                key={h.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(h)}
                onPointerMove={() => setActive(i)}
                className={`flex cursor-pointer items-baseline justify-between gap-4 px-3.5 py-2.5 ${i === active ? 'bg-canvas' : ''}`}
              >
                <span><span className="font-medium">{h.label}</span> <span className="block text-sm text-muted">{h.kind}</span></span>
                <span className="text-sm font-semibold tabular-nums">{dollars(h.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
