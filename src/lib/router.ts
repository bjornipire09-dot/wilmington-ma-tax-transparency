import { useSyncExternalStore } from 'react'

/** Hash routing, so the site works on any static host without server rules. */
export const ROUTES = ['', 'homes', 'receipt', 'simulator', 'budget', 'compare', 'relief', 'about'] as const
export type Route = (typeof ROUTES)[number]

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

export function parseHash(hash: string): { route: Route; params: URLSearchParams } {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  const route = (ROUTES as readonly string[]).includes(path) ? (path as Route) : ''
  return { route, params: new URLSearchParams(query) }
}

export function useRoute() {
  return parseHash(useSyncExternalStore(subscribe, () => window.location.hash))
}

export function href(route: Route, params?: Record<string, string | number>): string {
  const query = params ? `?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` : ''
  return `#/${route}${query}`
}
