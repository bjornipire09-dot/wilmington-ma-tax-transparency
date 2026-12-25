import { divRound } from './money'

export const MIN_ASSESSED_VALUE = 1_000
export const MAX_ASSESSED_VALUE = 1_000_000_000

/**
 * Annual property tax in cents.
 *
 *   tax = assessed value ÷ 1,000 × rate
 *
 * @param assessedValue whole dollars
 * @param rateCents     tax rate in cents per $1,000 of value ($11.67 is 1167)
 */
export function propertyTaxCents(assessedValue: number, rateCents: number): number {
  if (!Number.isSafeInteger(assessedValue) || assessedValue < 0) {
    throw new RangeError('Assessed value must be a whole, non-negative number of dollars')
  }
  if (!Number.isSafeInteger(rateCents) || rateCents < 0) {
    throw new RangeError('Rate must be a whole, non-negative number of cents')
  }
  return Number(divRound(BigInt(assessedValue) * BigInt(rateCents), 1000n))
}

export type ParsedValue = { ok: true; value: number } | { ok: false; error: string }

/** Read an assessed value typed by a person: "$769,849", "769849" and "769,849.00" all work. */
export function parseAssessedValue(input: string): ParsedValue {
  const text = input.trim().replace(/^\$\s*/, '')
  if (text === '') return { ok: false, error: 'Enter your property’s assessed value.' }
  if (text.startsWith('-')) return { ok: false, error: 'Enter a value above zero.' }
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{0,2})?$/.test(text)) {
    return { ok: false, error: 'Use numbers only, such as 769,849.' }
  }
  const value = Math.round(Number(text.replace(/,/g, '')))
  if (value < MIN_ASSESSED_VALUE) return { ok: false, error: 'Enter at least $1,000.' }
  if (value > MAX_ASSESSED_VALUE) return { ok: false, error: 'Enter $1 billion or less.' }
  return { ok: true, value }
}
