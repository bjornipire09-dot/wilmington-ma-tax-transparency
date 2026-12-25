const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const exact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const plain = new Intl.NumberFormat('en-US')

export const UNAVAILABLE = 'Not available'

/** Whole dollars in, "$157,191,688" out. */
export const dollars = (n: number) => whole.format(n)
/** Cents in, "$8,984.14" out. Also used for rates held in cents per $1,000. */
export const cents = (n: number) => exact.format(n / 100)
export const integer = (n: number) => plain.format(n)
export const percent = (share: number, digits = 1) => `${(share * 100).toFixed(digits)}%`

/** Dollars in, "$157.2M" or "$7.3M" out. */
export const millions = (n: number) => `$${(n / 1_000_000).toFixed(1)}M`

const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '')
export const signedDollars = (n: number) => sign(n) + whole.format(Math.abs(n))
export const signedCents = (n: number) => (n === 0 ? '$0.00' : sign(n) + exact.format(Math.abs(n) / 100))
export const signedPercent = (share: number, digits = 1) => {
  const text = (Math.abs(share) * 100).toFixed(digits)
  return `${Number(text) === 0 ? '' : sign(share)}${text}%`
}

export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
