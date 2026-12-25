import { townData } from '../../data'
import { cents, dollars, UNAVAILABLE } from '../../lib/format'
import type { Town, TownYear } from '../../types/finance'

export const YEAR = String(townData.meta.fiscalYear)
export const home = townData.towns.find((t) => t.id === 'wilmington')!
export const neighbors = townData.towns.filter((t) => t.id !== 'wilmington')

export type MetricId = 'residentialRateCents' | 'cipRateCents' | 'averageSingleFamilyBill' | 'averageSingleFamilyValue'

export const METRICS: Record<MetricId, { label: string; short: string; format: (n: number) => string; axis: (n: number) => string; describe: string }> = {
  residentialRateCents: { label: 'Residential rate', short: 'Residential tax rate', format: cents, axis: (n) => `$${n / 100}`, describe: 'Tax per $1,000 of assessed value on homes.' },
  cipRateCents: { label: 'Commercial rate', short: 'Commercial (CIP) tax rate', format: cents, axis: (n) => `$${n / 100}`, describe: 'Tax per $1,000 of assessed value on commercial, industrial and personal property.' },
  averageSingleFamilyBill: { label: 'Average bill', short: 'Average single-family tax bill', format: dollars, axis: (n) => `$${n / 1000}k`, describe: 'The state’s average annual tax bill for a single-family home.' },
  averageSingleFamilyValue: { label: 'Average home value', short: 'Average single-family assessed value', format: dollars, axis: (n) => `$${n / 1000}k`, describe: 'The state’s average assessed value for a single-family home.' },
}
export const metricOptions = (Object.keys(METRICS) as MetricId[]).map((value) => ({ value, label: METRICS[value].label }))

export const show = (metric: MetricId, y: TownYear | undefined) => {
  const v = y?.[metric]
  return v == null ? UNAVAILABLE : METRICS[metric].format(v)
}

/** One plain sentence on how a neighbor's rate and typical bill relate to Wilmington's. */
export function compareSentence(town: Town): string {
  const a = home.years[YEAR]
  const b = town.years[YEAR]
  if (a.residentialRateCents == null || b.residentialRateCents == null || a.averageSingleFamilyBill == null || b.averageSingleFamilyBill == null || a.averageSingleFamilyValue == null || b.averageSingleFamilyValue == null) {
    return `Some ${YEAR} figures for ${town.name} are not available, so the two towns cannot be fully compared.`
  }
  const rate = b.residentialRateCents - a.residentialRateCents
  const bill = b.averageSingleFamilyBill - a.averageSingleFamilyBill
  const values = `The average single-family home is assessed at ${dollars(b.averageSingleFamilyValue)} in ${town.name} and ${dollars(a.averageSingleFamilyValue)} in Wilmington`
  const word = (n: number) => (n > 0 ? 'higher' : 'lower')
  const link = Math.sign(rate) === Math.sign(bill) ? 'and its average bill is also' : 'but its average bill is'
  return `${town.name}’s residential rate is ${cents(Math.abs(rate))} ${word(rate)} than Wilmington’s, ${link} ${dollars(Math.abs(bill))} ${word(bill)}. ${values}.`
}
