import { allocateBill } from '../calculations/budgetAllocation'
import { propertyTaxCents } from '../calculations/propertyTax'
import { FY, wilmington } from '../data'
import type { PropertyClass } from '../types/finance'

export interface ReceiptLine {
  id: string
  label: string
  share: number
  cents: number
}

export type Period = 'year' | 'month' | 'day'
export const PERIODS: Record<Period, { per: number; label: string; total: string }> = {
  year: { per: 1, label: 'Per year', total: 'ESTIMATED ANNUAL TAX' },
  month: { per: 12, label: 'Per month', total: 'ESTIMATED TAX PER MONTH' },
  day: { per: 365, label: 'Per day', total: 'ESTIMATED TAX PER DAY' },
}

/** Read the period from a shared link. */
export const toPeriod = (text: string | null): Period => (text === 'month' || text === 'day' ? text : 'year')

export interface ReceiptData {
  /** Set when the value came from an address search. */
  address: string | null
  period: Period
  type: PropertyClass
  assessedValue: number
  rateCents: number
  totalCents: number
  lines: ReceiptLine[]
}

const categories = wilmington.budget.categories.map((c) => ({ id: c.id, label: c.label, amount: c.amounts[FY] }))

export function buildReceipt(type: PropertyClass, assessedValue: number, period: Period = 'year', address: string | null = null): ReceiptData {
  const rateCents = type === 'residential' ? wilmington.tax.residentialRateCents.value : wilmington.tax.cipRateCents.value
  const totalCents = Math.round(propertyTaxCents(assessedValue, rateCents) / PERIODS[period].per)
  const lines = allocateBill(totalCents, categories).map((l, i) => ({ ...l, label: categories[i].label }))
  return { address, period, type, assessedValue, rateCents, totalCents, lines }
}

export const CLASS_LABEL: Record<PropertyClass, string> = { residential: 'Residential', commercial: 'Commercial' }
export const RECEIPT_NOTE =
  'Illustration only. This is not a tax bill or proof of payment. It divides your estimated tax by each category’s share of the town budget. By law, property tax goes into the general fund and is not earmarked for any department.'
