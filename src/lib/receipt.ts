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

export interface ReceiptData {
  type: PropertyClass
  assessedValue: number
  rateCents: number
  totalCents: number
  lines: ReceiptLine[]
}

const categories = wilmington.budget.categories.map((c) => ({ id: c.id, label: c.label, amount: c.amounts[FY] }))

export function buildReceipt(type: PropertyClass, assessedValue: number): ReceiptData {
  const rateCents = type === 'residential' ? wilmington.tax.residentialRateCents.value : wilmington.tax.cipRateCents.value
  const totalCents = propertyTaxCents(assessedValue, rateCents)
  const lines = allocateBill(totalCents, categories).map((l, i) => ({ ...l, label: categories[i].label }))
  return { type, assessedValue, rateCents, totalCents, lines }
}

export const CLASS_LABEL: Record<PropertyClass, string> = { residential: 'Residential', commercial: 'Commercial' }
export const RECEIPT_NOTE =
  'Illustration only. This is not a tax bill or proof of payment. It divides your estimated tax by each category’s share of the town budget. By law, property tax goes into the general fund and is not earmarked for any department.'
