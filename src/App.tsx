import { lazy, Suspense, useEffect, useRef, type ComponentType } from 'react'
import { Footer } from './components/Navigation/Footer'
import { Header } from './components/Navigation/Header'
import { Container } from './components/ui'
import { PropertyProvider } from './lib/property'
import { useRoute, type Route } from './lib/router'
import About from './pages/About'
import Budget from './pages/Budget'
import Home from './pages/Home'
import Homes from './pages/Homes'
import Receipt from './pages/Receipt'
import Relief from './pages/Relief'

// These two pages load the charting library, so they are split out.
const Simulator = lazy(() => import('./pages/Simulator'))
const Comparison = lazy(() => import('./pages/Comparison'))

const PAGES: Record<Route, { title: string; Page: ComponentType }> = {
  '': { title: 'Overview', Page: Home },
  homes: { title: 'Find a home', Page: Homes },
  receipt: { title: 'My tax receipt', Page: Receipt },
  simulator: { title: 'Tax simulator', Page: Simulator },
  budget: { title: 'Budget breakdown', Page: Budget },
  compare: { title: 'Town comparison', Page: Comparison },
  relief: { title: 'Ways to lower your bill', Page: Relief },
  about: { title: 'About', Page: About },
}

export default function App() {
  const { route, params } = useRoute()
  const { title, Page } = PAGES[route]
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const section = params.get('section')

  useEffect(() => {
    document.title = `${title} | Wilmington Tax Receipt`
    if (section) {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    } else if (!first.current) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      main.current?.focus({ preventScroll: true })
    }
    first.current = false
  }, [route, title, section])

  return (
    <PropertyProvider>
      <button type="button" onClick={() => main.current?.focus()} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-paper focus:px-4 focus:py-2">Skip to content</button>
      <Header route={route} />
      <main ref={main} tabIndex={-1} className="min-h-[70vh] outline-none" onClick={(e) => {
        // A link to the section already in the address bar would otherwise do nothing the second time.
        const link = (e.target as Element).closest('a')
        if (section && link?.getAttribute('href') === window.location.hash) document.getElementById(section)?.scrollIntoView()
      }}>
        <Suspense fallback={<Container className="py-24 text-muted">Loading charts…</Container>}>
          <div key={route} className="page-enter"><Page /></div>
        </Suspense>
      </main>
      <Footer />
    </PropertyProvider>
  )
}
