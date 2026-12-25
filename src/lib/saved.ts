import { useSyncExternalStore } from 'react'

/**
 * Saved homes live in this browser's local storage and nowhere else.
 * There is no code in this project that sends them anywhere.
 */
const KEY = 'wilmington-saved-homes'
export const MAX_SAVED = 20

export interface SavedHome {
  id: string
  /** A market estimate the visitor typed in, in whole dollars. */
  estimate: number | null
}

function read(): SavedHome[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(list)) return []
    return list
      .filter((s): s is SavedHome => typeof s?.id === 'string')
      .map((s) => ({ id: s.id, estimate: Number.isSafeInteger(s.estimate) ? s.estimate : null }))
      .slice(0, MAX_SAVED)
  } catch {
    return []
  }
}

let saved = read()
const listeners = new Set<() => void>()

function write(next: SavedHome[]) {
  saved = next
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next))
    else localStorage.removeItem(KEY)
  } catch {
    // Storage is blocked or full. The list still works until the page closes.
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  saved = read()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}

export function useSaved() {
  const list = useSyncExternalStore(subscribe, () => saved)
  return {
    list,
    full: list.length >= MAX_SAVED,
    toggle: (id: string, estimate: number | null = null) =>
      write(saved.some((s) => s.id === id) ? saved.filter((s) => s.id !== id) : [...saved, { id, estimate }].slice(0, MAX_SAVED)),
    setEstimate: (id: string, estimate: number | null) => write(saved.map((s) => (s.id === id ? { ...s, estimate } : s))),
    clear: () => write([]),
  }
}
