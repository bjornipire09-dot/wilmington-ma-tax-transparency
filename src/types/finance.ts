export type PropertyClass = 'residential' | 'commercial'

/** How a number was obtained. Shown to readers wherever the number matters. */
export type FigureStatus = 'official' | 'reported' | 'calculated' | 'estimated' | 'unavailable'

export interface Figure {
  value: number
  status: FigureStatus
  source: string
  note?: string
}

export interface Source {
  title: string
  publisher: string
  url: string
  fiscalYear: string
  kind: 'official' | 'press'
  accessed: string
}

/** Keys look like "FY2027". Which one is current comes from meta.fiscalYear. */
export type BudgetYear = `FY${number}`

export interface BudgetComponent {
  label: string
  amounts: Record<BudgetYear, number>
}

export interface BudgetCategory {
  id: string
  label: string
  group: string
  /** Where these dollars appear in the official budget book. */
  officialCategories: string
  description: string
  amounts: Record<BudgetYear, number>
  components: BudgetComponent[]
}

export interface RevenueSource {
  label: string
  amount: number
  note: string
}

export interface TaxData {
  residentialRateCents: Figure
  cipRateCents: Figure
  totalLevy: Figure
  residentialLevy: Figure
  residentialValue: Figure
  openSpaceValue: Figure
  commercialValue: Figure
  industrialValue: Figure
  personalPropertyValue: Figure
  totalValue: Figure
  residentialFactor: Figure
  minimumResidentialFactor: Figure
  cipShift: Figure
  maximumCipShift: Figure
  averageSingleFamilyValue: Figure
  averageSingleFamilyBill: Figure
  priorAverageSingleFamilyBill: Figure
  averageCommercialValue: Figure
}

export interface MunicipalDataset {
  meta: {
    municipality: string
    state: string
    county: string
    fiscalYear: number
    fiscalYearStart: string
    fiscalYearEnd: string
    lastUpdated: string
  }
  sources: Record<string, Source>
  tax: TaxData
  presets: { smallBusinessValue: Figure }
  budget: {
    roundingNote: string
    sewerEnterprise: Figure
    total: Figure
    priorTotal: Figure
    townMeetingTotal: Figure
    yearBasis: Record<BudgetYear, string>
    revenue: RevenueSource[]
    categories: BudgetCategory[]
  }
}

/** One town in one fiscal year. Any field can be null when the state has not published it. */
export interface TownYear {
  residentialRateCents: number | null
  cipRateCents: number | null
  residentialValue: number | null
  cipValue: number | null
  totalValue: number | null
  totalLevy: number | null
  averageSingleFamilyValue: number | null
  averageSingleFamilyBill: number | null
  residentialFactor: number | null
  cipShift: number | null
}

export interface Town {
  id: string
  name: string
  note: string | null
  years: Record<string, TownYear>
}

export interface TownDataset {
  meta: { fiscalYear: number; years: number[]; lastUpdated: string; status: FigureStatus; sources: string[] }
  towns: Town[]
}
