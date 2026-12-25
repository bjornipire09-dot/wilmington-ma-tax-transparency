import { describe, expect, it } from 'vitest'
import { levyBase, officialClassification, townData, wilmington } from '../data'
import { allocateBill } from './budgetAllocation'
import { divCeil, divRound } from './money'
import { parseAssessedValue, propertyTaxCents } from './propertyTax'
import { classifyByFactor, classifyByShift } from './taxClassification'

const { tax, budget } = wilmington

describe('integer helpers', () => {
  it('rounds half up and rounds up', () => {
    expect(divRound(5n, 2n)).toBe(3n)
    expect(divRound(4n, 3n)).toBe(1n)
    expect(divCeil(4n, 3n)).toBe(2n)
    expect(divCeil(6n, 3n)).toBe(2n)
  })
  it('rejects bad input', () => {
    expect(() => divRound(1n, 0n)).toThrow()
    expect(() => divRound(-1n, 2n)).toThrow()
  })
})

describe('property tax at official FY2027 rates', () => {
  it('uses the state-published rates', () => {
    expect(tax.residentialRateCents.value).toBe(1167)
    expect(tax.cipRateCents.value).toBe(2696)
  })
  it('reproduces the official average single-family bill', () => {
    const cents = propertyTaxCents(tax.averageSingleFamilyValue.value, tax.residentialRateCents.value)
    expect(cents).toBe(898_414)
    expect(Math.round(cents / 100)).toBe(tax.averageSingleFamilyBill.value)
  })
  it('reproduces the $323.60 increase reported from the classification hearing', () => {
    // The reported averages are rounded to whole dollars, so allow one cent.
    const increase = propertyTaxCents(769_850, 1167) - propertyTaxCents(759_032, 1141)
    expect(Math.abs(increase - 32_360)).toBeLessThanOrEqual(1)
  })
  it('taxes $1,000,000 of commercial property at $26,960', () => {
    expect(propertyTaxCents(1_000_000, tax.cipRateCents.value)).toBe(2_696_000)
  })
  it('handles zero and rejects invalid values', () => {
    expect(propertyTaxCents(0, 1167)).toBe(0)
    for (const bad of [-1, 1.5, NaN, Infinity]) expect(() => propertyTaxCents(bad, 1167)).toThrow()
  })
})

describe('assessed value input', () => {
  it.each([
    ['769849', 769_849],
    ['$769,849', 769_849],
    [' $ 769,849.00 ', 769_849],
    ['1000000000', 1_000_000_000],
  ])('accepts %s', (text, value) => expect(parseAssessedValue(text)).toEqual({ ok: true, value }))
  it.each(['', '   ', 'abc', '-500', '0', '999', '1e6', '7,69,849', '1000000001', '$', '12.345'])('rejects "%s"', (text) =>
    expect(parseAssessedValue(text).ok).toBe(false),
  )
})

describe('classification formula against Wilmington FY2027', () => {
  it('has class values that add up to the official total', () => {
    expect(levyBase.residentialValue + levyBase.cipValue).toBe(tax.totalValue.value)
  })
  it('derives the approved residential factor and both certified rates from the 1.75 shift', () => {
    expect(officialClassification.residentialFactor).toBe(tax.residentialFactor.value)
    expect(officialClassification.residentialRateCents).toBe(tax.residentialRateCents.value)
    expect(officialClassification.cipRateCents).toBe(tax.cipRateCents.value)
  })
  it('matches the levy shares presented at the hearing', () => {
    expect(officialClassification.residentialLevyShare * 100).toBeCloseTo(57.2422, 4)
    expect(officialClassification.cipLevyShare * 100).toBeCloseTo(42.7578, 4)
  })
  it('matches the residential levy published by the state to within one dollar of rate rounding', () => {
    // The state multiplies class value by the rounded rate, so compare on that basis.
    const published = Math.round((levyBase.residentialValue * officialClassification.residentialRateCents) / 100_000)
    expect(Math.abs(published - tax.residentialLevy.value)).toBeLessThanOrEqual(1)
  })
})

describe('classification formula against every town and year in the dataset', () => {
  const cases = townData.towns.flatMap((t) => Object.entries(t.years).map(([year, y]) => ({ name: `${t.name} FY${year}`, y })))
  it('covers six towns over six years', () => expect(cases).toHaveLength(36))
  it.each(cases)('$name', ({ name, y }) => {
    const c = classifyByFactor(
      { totalLevy: y.totalLevy!, residentialValue: y.residentialValue!, cipValue: y.cipValue! },
      BigInt(Math.round(y.residentialFactor! * 1_000_000)),
    )
    expect(c.cipShift).toBeCloseTo(y.cipShift!, 4)
    expect(Math.abs(c.cipRateCents - y.cipRateCents!)).toBeLessThanOrEqual(1)
    const residentialGap = y.residentialRateCents! - c.residentialRateCents
    if (name.startsWith('Reading')) {
      // Reading's senior exemption is funded by other homeowners after classification. Its
      // assessor put the effect at about five cents on the FY2027 residential rate.
      expect(residentialGap).toBeGreaterThanOrEqual(4)
      expect(residentialGap).toBeLessThanOrEqual(6)
    } else {
      expect(Math.abs(residentialGap)).toBeLessThanOrEqual(1)
    }
  })
})

describe('what-if simulation', () => {
  const shifts = Array.from({ length: 76 }, (_, i) => 1 + i / 100)
  it('raises exactly the same levy at every slider position', () => {
    for (const s of shifts) {
      const c = classifyByShift(levyBase, s)
      expect(c.residentialLevy + c.cipLevy).toBe(tax.totalLevy.value)
    }
  })
  it('keeps the levy raised by cent-rounded rates within 0.05%', () => {
    for (const s of shifts) {
      const c = classifyByShift(levyBase, s)
      const raised = (levyBase.residentialValue * c.residentialRateCents + levyBase.cipValue * c.cipRateCents) / 100_000
      expect(Math.abs(raised / tax.totalLevy.value - 1)).toBeLessThan(0.0005)
    }
  })
  it('gives one shared rate at a shift of 1.00', () => {
    const c = classifyByShift(levyBase, 1)
    expect(c.residentialFactor).toBe(1)
    expect(c.residentialRateCents).toBe(1541)
    expect(c.cipRateCents).toBe(1541)
  })
  it('moves the two rates in opposite directions', () => {
    for (let i = 1; i < shifts.length; i++) {
      const a = classifyByShift(levyBase, shifts[i - 1])
      const b = classifyByShift(levyBase, shifts[i])
      expect(b.residentialRateCents).toBeLessThan(a.residentialRateCents)
      expect(b.cipRateCents).toBeGreaterThan(a.cipRateCents)
    }
  })
  it('rejects impossible input', () => {
    expect(() => classifyByShift(levyBase, 5)).toThrow()
    expect(() => classifyByShift({ ...levyBase, cipValue: 0 }, 1)).toThrow()
  })
})

describe('receipt allocation', () => {
  const inputs = budget.categories.map((c) => ({ id: c.id, amount: c.amounts.FY2027 }))
  it('adds up to the bill to the cent for a wide range of bills', () => {
    const bills = [0, 1, 7, 99, 898_414, 2_696_000, 2_696_000_000]
    for (let v = 1_000; v < 5_000_000; v += 13_337) bills.push(propertyTaxCents(v, 1167), propertyTaxCents(v, 2696))
    for (const bill of bills) {
      expect(allocateBill(bill, inputs).reduce((s, l) => s + l.cents, 0)).toBe(bill)
    }
  })
  it('keeps every line within one cent of its exact share', () => {
    for (const l of allocateBill(898_414, inputs)) expect(Math.abs(l.cents - 898_414 * l.share)).toBeLessThan(1)
  })
  it('rejects invalid input', () => {
    expect(() => allocateBill(1.5, inputs)).toThrow()
    expect(() => allocateBill(100, [])).toThrow()
  })
})

describe('budget dataset', () => {
  const sum = (year: 'FY2026' | 'FY2027') => budget.categories.reduce((s, c) => s + c.amounts[year], 0)
  it('reconciles to the published totals, allowing the $1 rounding in the budget book', () => {
    expect(budget.total.value).toBe(157_191_688)
    expect(sum('FY2027') - budget.total.value).toBe(1)
    expect(sum('FY2026')).toBe(budget.priorTotal.value)
  })
  it('has components that add up to each category', () => {
    for (const c of budget.categories) {
      expect(c.components.reduce((s, x) => s + x.amounts.FY2027, 0), c.id).toBe(c.amounts.FY2027)
      expect(c.components.reduce((s, x) => s + x.amounts.FY2026, 0), c.id).toBe(c.amounts.FY2026)
    }
  })
  it('has revenue that funds the whole budget', () => {
    expect(budget.revenue.reduce((s, r) => s + r.amount, 0)).toBe(budget.total.value)
  })
})

describe('data provenance', () => {
  it('ties every figure to a listed source', () => {
    for (const f of [...Object.values(tax), budget.total, budget.priorTotal, budget.townMeetingTotal]) {
      expect(wilmington.sources[f.source], f.source).toBeDefined()
    }
    for (const s of townData.meta.sources) expect(wilmington.sources[s]).toBeDefined()
  })
  it('uses the same fiscal year in both datasets, and agrees on Wilmington', () => {
    expect(townData.meta.fiscalYear).toBe(wilmington.meta.fiscalYear)
    const w = townData.towns.find((t) => t.id === 'wilmington')!.years[String(wilmington.meta.fiscalYear)]
    expect(w.residentialRateCents).toBe(tax.residentialRateCents.value)
    expect(w.cipRateCents).toBe(tax.cipRateCents.value)
    expect(w.totalLevy).toBe(tax.totalLevy.value)
    expect(w.averageSingleFamilyBill).toBe(tax.averageSingleFamilyBill.value)
  })
})
