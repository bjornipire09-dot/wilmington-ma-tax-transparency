import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { href, type Route } from '../../lib/router'
import { Container } from '../ui'

const LINKS: { route: Route; label: string }[] = [
  { route: '', label: 'Overview' },
  { route: 'receipt', label: 'My tax receipt' },
  { route: 'simulator', label: 'Tax simulator' },
  { route: 'budget', label: 'Budget breakdown' },
  { route: 'compare', label: 'Town comparison' },
  { route: 'about', label: 'About' },
]

export function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper">
      <Container className="flex h-16 items-center justify-between gap-6">
        <a href={href('')} className="flex items-center gap-2.5 font-semibold tracking-tight">
          <img src="./favicon.svg" alt="" className="size-7" />
          Wilmington Tax Receipt
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-1">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={href(l.route)}
                  aria-current={route === l.route ? 'page' : undefined}
                  className="relative flex h-16 items-center px-3 text-[0.9375rem] text-muted transition-colors hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink aria-[current]:after:absolute aria-[current]:after:inset-x-3 aria-[current]:after:bottom-0 aria-[current]:after:h-0.5 aria-[current]:after:bg-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </Container>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="absolute inset-x-0 border-b border-line bg-paper pb-3 shadow-lg lg:hidden">
          <ul>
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
