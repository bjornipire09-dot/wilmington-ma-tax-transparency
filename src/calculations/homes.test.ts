import { describe, expect, it } from 'vitest'
import { HOME_VALUE_YEAR, levyBase, officialClassification, townData, wilmington } from '../data'
import file from '../data/homes.json'
import { buildReceipt } from '../lib/receipt'
import { addedTaxCents } from './budgetIncrease'
import { certainMatch, compareHome, median, readHomes, searchHomes, zillowUrl, type HomesFile } from './homes'
import { classifyByFactor } from './taxClassification'

const data = file as HomesFile
const homes = readHomes(data)
const first = (q: string) => searchHomes(homes, q).matches[0]?.label

describe('property records', () => {
  it('belong to the fiscal year they are labeled with', () => {
    const state = townData.towns.find((t) => t.id === 'wilmington')!.years[data.valueYear]!
    expect(Math.abs(data.averageSingleFamily / state.averageSingleFamilyValue! - 1)).toBeLessThan(0.001)
    expect(HOME_VALUE_YEAR).toBe(`FY${data.valueYear}`)
    const total = homes.filter((h) => h.taxClass === 'residential').reduce((s, h) => s + h.value, 0)
    // Vacant residential land is left out, so the total is a little under the state's.
    expect(total / state.residentialValue!).toBeGreaterThan(0.97)
    expect(total / state.residentialValue!).toBeLessThanOrEqual(1)
  })
  it('have unique ids and sensible values', () => {
    expect(new Set(homes.map((h) => h.id)).size).toBe(homes.length)
    for (const h of homes) {
      expect(h.value).toBeGreaterThanOrEqual(1000)
      expect(h.land).toBeLessThanOrEqual(h.value)
      if (h.built) expect(h.built).toBeGreaterThan(1600)
    }
  })
  it('carry only the listed fields, and no owner names', () => {
    expect(Object.keys(data).sort()).toEqual(['averageSingleFamily', 'height', 'rows', 'streets', 'types', 'valueYear', 'width'])
    expect(data.rows.every((r) => r.length === 10)).toBe(true)
  })
})

describe('address search', () => {
  it.each([
    ['30 clark st', '30 Clark St'],
    ['30 Clark Street, Wilmington, MA 01887', '30 Clark St'],
    ['  30   CLARK ', '30 Clark St'],
    ['6 isabella way', '6 Isabella Way'],
    ['10 middlesex ave #5', '10 Middlesex Ave Unit 5'],
    ['10 middlesex avenue unit 5', '10 Middlesex Ave Unit 5'],
    ['30 clrak st', undefined],
    ['6 isabela way', '6 Isabella Way'],
  ])('finds %s', (q, label) => expect(first(q)).toBe(label))
  it('reports corrected spelling and handles nonsense', () => {
    expect(searchHomes(homes, '6 isabela way').corrected).toBe(true)
    for (const q of ['', ' ', 'x', '#', '99999 nowhere', '<script>', '((', 'unit 5']) expect(() => searchHomes(homes, q)).not.toThrow()
    expect(searchHomes(homes, '99999 nowhere').matches).toEqual([])
  })
  it('finds every property by its own address', () => {
    for (const h of homes.filter((_, i) => i % 97 === 0)) {
      const plain = h.label.replace(/ \(record.*/, '').replace(/ Rear$/, '')
      expect(searchHomes(homes, plain, 60).matches.map((m) => m.id)).toContain(h.id)
    }
  })
})

describe('choosing without tapping a result', () => {
  const pick = (q: string) => certainMatch(searchHomes(homes, q).matches, q)?.label
  it('accepts a full address, even when longer numbers also match', () => {
    for (const q of ['7 river st', '7 River St Wilmington MA 01887 United States', '30 clark st', '195 salem st unit 1308']) expect(pick(q), q).toBeDefined()
    expect(pick('7 river st')).toBe('7 River St')
  })
  it('does not guess between several', () => {
    expect(pick('clark')).toBeUndefined()
    expect(pick('195 salem st')).toBeUndefined()
  })
})

describe('home comparisons', () => {
  it('takes medians', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 2, 3])).toBe(3)
  })
  it('compares like with like', () => {
    const home = homes.find((h) => h.label === '30 Clark St')!
    const c = compareHome(homes, home)
    expect(c.above).toBeGreaterThan(0)
    expect(c.above).toBeLessThan(0.5)
    expect(c.similar!.count).toBeGreaterThanOrEqual(5)
    expect(c.similar!.difference).toBeCloseTo(home.value / c.similar!.median - 1, 10)
  })
  it('builds a Zillow search link', () => {
    expect(zillowUrl(homes.find((h) => h.label === '30 Clark St')!)).toBe('https://www.zillow.com/homes/30-Clark-St%2C-Wilmington%2C-MA-01887_rb/')
  })
})

describe('budget increase', () => {
  const factor = officialClassification.residentialFactor
  it('matches a full recalculation with the larger levy', () => {
    const extra = 5_000_000
    const then = classifyByFactor({ ...levyBase, totalLevy: levyBase.totalLevy + extra }, BigInt(Math.round(factor * 1e6)))
    for (const [type, now, next] of [['residential', officialClassification.residentialRateCents, then.residentialRateCents], ['commercial', officialClassification.cipRateCents, then.cipRateCents]] as const) {
      // Real rates round to the cent, so on $1,000,000 the two can differ by up to $10 on each side.
      expect(Math.abs(addedTaxCents(levyBase, factor, 1_000_000, extra, type) - (next - now) * 1000)).toBeLessThanOrEqual(1000)
    }
  })
  it('collects exactly the extra amount across both classes', () => {
    const r = addedTaxCents(levyBase, factor, levyBase.residentialValue, 1_000_000, 'residential')
    const c = addedTaxCents(levyBase, factor, levyBase.cipValue, 1_000_000, 'commercial')
    expect(Math.abs(r + c - 100_000_000)).toBeLessThanOrEqual(1)
  })
})

describe('receipt periods', () => {
  it.each([['year', 1], ['month', 12], ['day', 365]] as const)('adds up per %s', (period, n) => {
    const r = buildReceipt('residential', wilmington.tax.averageSingleFamilyValue.value, period)
    expect(r.lines.reduce((s, l) => s + l.cents, 0)).toBe(r.totalCents)
    expect(r.totalCents).toBe(Math.round(898_414 / n))
  })
})
