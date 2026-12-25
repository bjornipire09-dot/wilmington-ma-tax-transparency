export type AgeBand = 'under60' | '60' | '65' | '70'
export interface Answers {
  age: AgeBand
  veteran: boolean
  spouse: boolean
  blind: boolean
}
const AT_LEAST: Record<AgeBand, number> = { under60: 0, '60': 60, '65': 65, '70': 70 }

export interface Program {
  id: string
  name: string
  law: string
  amount: string
  what: string
  limits: string[]
  how: string
  fits: (a: Answers) => boolean
}

/** From the Board of Assessors' "Summary of Wilmington Property Tax Relief Programs-FY2027" (rev. 9/15/26). */
export const PROGRAMS: Program[] = [
  { id: 'veterans', name: 'Veterans exemption', law: 'Clause 22', amount: '$410 up to the entire tax', what: 'For veterans with a service-related disability or certain medals, and widows of eligible veterans.', limits: ['Needs a Veterans Administration letter showing the percentage of disability', 'Residency and ownership rules apply'], how: 'Apply each year to the Assessors', fits: (a) => a.veteran },
  { id: 'elderly', name: 'Elderly exemption', law: 'Clause 41C/41D', amount: '$500 to $1,000', what: 'Reduces the property tax of seniors with limited income and assets.', limits: ['Age 70 by July 1', 'Income up to $26,687 single or $40,030 married, including Social Security', 'Assets up to $41,080 single or $51,350 married, not counting the home', 'Massachusetts resident for the last 10 years, and owned and lived in property for any 5'], how: 'Apply each year to the Assessors', fits: (a) => AT_LEAST[a.age] >= 70 },
  { id: 'circuit', name: 'Senior “Circuit Breaker” credit', law: 'State income tax credit', amount: 'Up to $2,820', what: 'A state income tax credit, paid as a refund if you owe no tax, when property tax plus half of water and sewer charges is more than 10% of income.', limits: ['Age 65 by December 31 of the tax year', 'Income up to $75,000 single, $95,000 head of household, $112,000 married filing jointly', 'Home assessed at $1,298,000 or less as of January 1, 2025'], how: 'File Schedule CB with your state income tax return', fits: (a) => AT_LEAST[a.age] >= 65 },
  { id: 'workoff', name: 'Senior work-off abatement', law: 'M.G.L. c. 59 § 5K', amount: 'Up to $2,000', what: 'Lowers your bill in exchange for volunteering for the town, at $15 an hour for up to about 133 hours.', limits: ['Age 60 or older', 'Wilmington resident with limited financial resources', 'You or your spouse must own and live in the home'], how: 'Applications are at the Town Manager’s Office from October 1, 2026', fits: (a) => AT_LEAST[a.age] >= 60 },
  { id: 'spouse', name: 'Surviving spouse, minor or elderly exemption', law: 'Clause 17D/17E', amount: '$233 to $466', what: 'For surviving spouses and minors of any age, and seniors aged 70 or older.', limits: ['Assets up to $51,350, not counting the home', 'Seniors must have owned and lived in the home for any 5 years', 'Surviving spouses must own and live in it as of July 1'], how: 'Apply each year to the Assessors', fits: (a) => a.spouse || AT_LEAST[a.age] >= 70 },
  { id: 'deferral', name: 'Senior deferral', law: 'Clause 41A', amount: 'Any amount, up to the maximum deferral', what: 'Postpones property tax until the home is sold or the estate is settled. This is a loan against the home: FY2027 interest is 8.00%.', limits: ['Age 65 or older', 'Income up to $40,000', 'Massachusetts resident for 10 years, and owned and lived in property for 5'], how: 'Apply each year to the Assessors', fits: (a) => AT_LEAST[a.age] >= 65 },
  { id: 'blind', name: 'Blind exemption', law: 'M.G.L. c. 59 § 5', amount: '$500 to $1,000', what: 'Reduces the property tax of legally blind homeowners.', limits: ['Needs a Certificate of Blindness from the Massachusetts Commission for the Blind as of July 1'], how: 'Apply each year to the Assessors', fits: (a) => a.blind },
]
