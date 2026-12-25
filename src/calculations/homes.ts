import type { PropertyClass } from '../types/finance'

/** One property from the public assessor extract. Owner names are never included. */
export interface Home {
  id: string
  street: string
  number: string
  unit: string
  /** Full street address, for display. */
  label: string
  kind: string
  taxClass: PropertyClass
  value: number
  land: number
  /** Null when the record has no year or area. */
  built: number | null
  area: number | null
  /** Metres east and north of the south-west corner of town. */
  x: number
  y: number
}

export interface HomesFile {
  valueYear: number
  averageSingleFamily: number
  types: string[]
  streets: string[]
  width: number
  height: number
  rows: (string | number)[][]
}

const FIRST_BUSINESS_TYPE = 6
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function readHomes(file: HomesFile): Home[] {
  const addresses = file.rows.map(([s, n, u]) => `${n} ${file.streets[s as number]}${u ? (u === 'Rear' ? ' Rear' : ` Unit ${u}`) : ''}`)
  const total = new Map<string, number>()
  for (const a of addresses) total.set(a, (total.get(a) ?? 0) + 1)
  const used = new Map<string, number>()
  return file.rows.map((row, i) => {
    const [s, number, unit, type, value, land, built, area, x, y] = row as [number, string, string, number, number, number, number, number, number, number]
    const address = addresses[i]
    const nth = (used.get(address) ?? 0) + 1
    used.set(address, nth)
    const of = total.get(address)!
    return {
      id: slug(address) + (nth > 1 ? `--${nth}` : ''),
      street: file.streets[s], number, unit,
      label: of > 1 ? `${address} (record ${nth} of ${of})` : address,
      kind: file.types[type],
      taxClass: type >= FIRST_BUSINESS_TYPE ? 'commercial' : 'residential',
      value, land, built: built || null, area: area || null, x, y,
    }
  })
}

const WORDS: Record<string, string> = {
  street: 'st', road: 'rd', avenue: 'ave', av: 'ave', drive: 'dr', lane: 'ln', circle: 'cir', court: 'ct', place: 'pl',
  terrace: 'ter', terr: 'ter', extension: 'ext', way: 'way', apt: 'unit', apartment: 'unit', no: 'unit', north: 'north', saint: 'st',
}
const IGNORED = new Set(['wilmington', 'ma', 'mass', 'massachusetts', '01887', 'usa', 'us', 'united', 'states'])

export function normalize(text: string): string[] {
  return text.toLowerCase()
    // House numbers written as "5-11" or "346 R" become one word.
    .replace(/^\s*(\d+)\s*-\s*(\d+)/, '$1$2').replace(/^\s*(\d+) ([a-z]) (?=\S)/, '$1$2 ')
    .replace(/#\s*/g, ' unit ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter((w) => w && !IGNORED.has(w)).map((w) => WORDS[w] ?? w)
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

/** Finds addresses as they are typed. Understands "30 clark street", "clark", "10 middlesex #5" and small typos. */
export function searchHomes(homes: Home[], query: string, limit = 8): { matches: Home[]; corrected: boolean } {
  let words = normalize(query)
  let unit = ''
  const at = words.indexOf('unit')
  if (at > 0) {
    unit = words.slice(at + 1).join('')
    words = words.slice(0, at)
  }
  const number = /^\d/.test(words[0] ?? '') ? words[0] : ''
  const street = words.slice(number ? 1 : 0).join(' ')
  if (!number && street.length < 2) return { matches: [], corrected: false }

  const find = (fits: (name: string) => number) => {
    const found: { home: Home; score: number }[] = []
    const cache = new Map<string, number>()
    for (const home of homes) {
      let score = cache.get(home.street)
      if (score === undefined) cache.set(home.street, (score = fits(normalize(home.street).join(' '))))
      if (score < 0) continue
      const n = home.number.toLowerCase().replace(/[^a-z0-9]/g, '')
      if (number && !n.startsWith(number)) continue
      if (unit && !home.unit.toLowerCase().startsWith(unit)) continue
      found.push({ home, score: score + (n === number ? 0 : 10) })
    }
    // The file is already in street and number order, and sort is stable.
    return found.sort((a, b) => a.score - b.score).slice(0, limit).map((f) => f.home)
  }

  const matches = find((name) => (name.startsWith(street) ? 0 : name.includes(` ${street}`) ? 1 : -1))
  if (matches.length || street.length < 4) return { matches, corrected: false }
  const typed = street.replace(/ (st|rd|ave|dr|ln|cir|ct|pl|ter|way|ext)$/, '')
  const corrected = find((name) => {
    const d = distance(typed, name.split(' ').slice(0, -1).join(' '))
    return d <= (typed.length > 6 ? 2 : 1) ? d : -1
  })
  return { matches: corrected, corrected: corrected.length > 0 }
}

/** The one property an entry clearly means, or null when the person still has to choose. */
export function certainMatch(matches: Home[], query: string): Home | null {
  if (matches.length === 1) return matches[0]
  const words = normalize(query)
  const exact = matches.filter((h) => normalize(h.label).join(' ') === words.join(' '))
  if (exact.length === 1) return exact[0]
  const sameNumber = matches.filter((h) => h.number.toLowerCase() === words[0])
  return sameNumber.length === 1 ? sameNumber[0] : null
}

export function median(values: number[]): number {
  const v = [...values].sort((a, b) => a - b)
  const mid = v.length >> 1
  return v.length % 2 ? v[mid] : Math.round((v[mid - 1] + v[mid]) / 2)
}

export interface HomeContext {
  /** Share of the same kind of property in town with a lower value. */
  above: number
  sameKind: number
  similar: { count: number; median: number; difference: number; minArea: number; maxArea: number } | null
  street: { count: number; median: number } | null
}

const MIN_GROUP = 5

/** How a home's value sits against others. Similar means same kind, within 15% of the size and 15 years of the age. */
export function compareHome(homes: Home[], home: Home): HomeContext {
  const kind = homes.filter((h) => h.kind === home.kind && h.id !== home.id)
  const { area, built } = home
  const similar = area && built
    ? kind.filter((h) => h.area && h.built && Math.abs(h.area - area) <= area * 0.15 && Math.abs(h.built - built) <= 15)
    : []
  const street = kind.filter((h) => h.street === home.street)
  const mid = similar.length >= MIN_GROUP ? median(similar.map((h) => h.value)) : 0
  return {
    above: kind.length ? kind.filter((h) => h.value < home.value).length / kind.length : 0,
    sameKind: kind.length + 1,
    similar: mid && area ? { count: similar.length, median: mid, difference: (home.value - mid) / mid, minArea: Math.round(area * 0.85), maxArea: Math.round(area * 1.15) } : null,
    street: street.length >= MIN_GROUP ? { count: street.length, median: median(street.map((h) => h.value)) } : null,
  }
}

/** Opens Zillow's own search for this address. Nothing is sent to Zillow until the link is clicked. */
export function zillowUrl(home: Home): string {
  const unit = home.unit && home.unit !== 'Rear' ? ` UNIT ${home.unit}` : ''
  const address = `${home.number} ${home.street}${unit}, Wilmington, MA 01887`
  return `https://www.zillow.com/homes/${encodeURIComponent(address.replace(/\s+/g, '-'))}_rb/`
}
