import type { LevyBase } from './taxClassification'

/**
 * What raising more through property tax would add to one bill, in cents, with assessed values
 * and the residential factor unchanged.
 *
 *   residential: value × extra levy × F ÷ T
 *   business:    value × extra levy × s ÷ T
 *
 * Rates are not rounded to the cent here, so small increases still show.
 */
export function addedTaxCents(base: LevyBase, factor: number, assessedValue: number, extraLevy: number, type: 'residential' | 'commercial'): number {
  const total = base.residentialValue + base.cipValue
  const share = type === 'residential' ? factor : (total - factor * base.residentialValue) / base.cipValue
  return Math.round((assessedValue * extraLevy * share * 100) / total)
}
