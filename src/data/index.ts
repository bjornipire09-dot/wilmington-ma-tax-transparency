import type { BudgetYear, MunicipalDataset, TownDataset } from '../types/finance'
import type { LevyBase } from '../calculations/taxClassification'
import { classifyByShift } from '../calculations/taxClassification'
import wilmingtonJson from './wilmington-fy2027.json'
import townsJson from './neighboring-towns.json'

/** For a new fiscal year, replace the two JSON files. The README lists the few sentences to re-read. */
export const wilmington = wilmingtonJson as MunicipalDataset
export const townData = townsJson as TownDataset

const { tax } = wilmington

export const FY = `FY${wilmington.meta.fiscalYear}` as BudgetYear
/** The year the single-property values in homes.json belong to. A test checks it against the file. */
export const HOME_VALUE_YEAR = 'FY2026'
export const PRIOR_FY = `FY${wilmington.meta.fiscalYear - 1}` as BudgetYear

export const levyBase: LevyBase = {
  totalLevy: tax.totalLevy.value,
  residentialValue: tax.residentialValue.value + tax.openSpaceValue.value,
  cipValue: tax.commercialValue.value + tax.industrialValue.value + tax.personalPropertyValue.value,
}

export const officialClassification = classifyByShift(levyBase, tax.cipShift.value)
