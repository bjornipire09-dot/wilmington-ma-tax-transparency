/**
 * Integer helpers. Money is held as whole cents and tax rates as whole cents
 * per $1,000 of value, so every calculation is exact and repeatable.
 */

/** Divide two non-negative integers, rounding half up. */
export function divRound(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) throw new RangeError('denominator must be positive')
  if (numerator < 0n) throw new RangeError('numerator must not be negative')
  return (2n * numerator + denominator) / (2n * denominator)
}

/** Divide two non-negative integers, rounding up. */
export function divCeil(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) throw new RangeError('denominator must be positive')
  if (numerator < 0n) throw new RangeError('numerator must not be negative')
  return (numerator + denominator - 1n) / denominator
}
