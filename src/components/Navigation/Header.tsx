import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useMarker } from '../../lib/motion'
import { href, type Route } from '../../lib/router'
import { Container } from '../ui'

const LINKS: { route: Route; label: string }[] = [
  { route: '', label: 'Overview' },
  { route: 'homes', label: 'Find a home' },
  { route: 'receipt', label: 'My receipt' },
  { route: 'budget', label: 'Budget' },
  { route: 'simulator', label: 'Simulator' },
  { route: 'compare', label: 'Nearby towns' },
  { route: 'relief', label: 'Lower my bill' },
  { route: 'about', label: 'About' },
]

export function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  const { ref, box } = useMarker<HTMLUListElement>('[aria-current]', route)

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a href={href('')} className="group flex shrink-0 items-center gap-2.5 font-semibold tracking-tight">
          <img src="./favicon.svg" alt="" className="logo size-7" />
          Wilmington Tax Receipt
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul ref={ref} className="nav-enter relative flex gap-1 xl:gap-2">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={href(l.route)}
                  aria-current={route === l.route ? 'page' : undefined}
                  className="flex h-16 items-center px-2 text-ui whitespace-nowrap font-medium text-muted transition-colors hover:text-ink aria-[current]:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
            {box && <li aria-hidden className="marker absolute bottom-0 h-0.5 bg-ink" style={{ left: box.left + 8, width: box.width - 16 }} />}
          </ul>
        </nav>
        <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </Container>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="menu-enter absolute inset-x-0 border-b border-line bg-paper pb-3 shadow-lg lg:hidden">
          <ul className="nav-enter">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={href(l.route)} onClick={() => setOpen(false)} aria-current={route === l.route ? 'page' : undefined} className="block px-5 py-3 text-muted aria-[current]:font-semibold aria-[current]:text-ink sm:px-8">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
