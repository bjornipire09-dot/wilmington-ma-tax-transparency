export interface AllocationInput {
  id: string
  amount: number
}

export interface AllocatedLine {
  id: string
  /** Share of the budget, 0 to 1. */
  share: number
  cents: number
}

/**
 * Split a tax bill across budget categories in proportion to spending.
 *
 * Uses the largest-remainder method: every line is rounded down to the cent,
 * then the leftover cents go one at a time to the lines with the largest
 * dropped fractions. The lines therefore add up to the bill exactly, and no
 * line is more than one cent away from its unrounded amount.
 */
export function allocateBill(totalCents: number, categories: AllocationInput[]): AllocatedLine[] {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) {
    throw new RangeError('Total must be a whole, non-negative number of cents')
  }
  if (categories.some((c) => !Number.isSafeInteger(c.amount) || c.amount < 0)) {
    throw new RangeError('Category amounts must be whole, non-negative dollars')
  }
  const budget = categories.reduce((sum, c) => sum + BigInt(c.amount), 0n)
  if (budget === 0n) throw new RangeError('Budget must be greater than zero')

  const lines = categories.map((c, index) => {
    const exact = BigInt(totalCents) * BigInt(c.amount)
    return { index, id: c.id, amount: c.amount, floor: exact / budget, remainder: exact % budget }
  })
  let leftover = BigInt(totalCents) - lines.reduce((sum, l) => sum + l.floor, 0n)
  const byRemainder = [...lines].sort((a, b) =>
    a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1,
  )
  for (const line of byRemainder) {
    if (leftover === 0n) break
    line.floor += 1n
    leftover -= 1n
  }
  return lines.map((l) => ({ id: l.id, share: l.amount / Number(budget), cents: Number(l.floor) }))
}
