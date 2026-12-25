import { divCeil, divRound } from './money'

/**
 * Massachusetts property tax classification (M.G.L. c. 40 § 56; c. 58 § 1A).
 *
 *   R = residential + open space value    C = CIP value    T = R + C
 *   L = total tax levy (fixed)            s = CIP shift    F = residential factor
 *
 *   Residential share of levy = F × R/T
 *   CIP share of levy         = 1 − F × R/T
 *   F = (1 − s × C/T) ÷ (R/T)  =  (T − s × C) ÷ R
 *
 *   Residential rate = L × F × (R/T) ÷ R × 1,000
 *   CIP rate         = L × (1 − F × R/T) ÷ C × 1,000
 *
 * F and s are two descriptions of one decision. Setting either fixes the
 * other, and the two shares always add up to the whole levy.
 */

/** Shifts are held as whole hundred-thousandths, factors as whole millionths. */
const SHIFT_SCALE = 100_000n
const FACTOR_SCALE = 1_000_000n

export interface LevyBase {
  totalLevy: number
  /** Residential plus open space value. */
  residentialValue: number
  /** Commercial, industrial and personal property value. */
  cipValue: number
}

export interface Classification {
  cipShift: number
  residentialFactor: number
  /** Rates in cents per $1,000, rounded to the cent as they are on a real bill. */
  residentialRateCents: number
  cipRateCents: number
  /** Each side's part of the levy, in whole dollars. The two always sum to the levy. */
  residentialLevy: number
  cipLevy: number
  residentialLevyShare: number
  cipLevyShare: number
}

function assertBase({ totalLevy, residentialValue, cipValue }: LevyBase): void {
  for (const n of [totalLevy, residentialValue, cipValue]) {
    if (!Number.isSafeInteger(n) || n <= 0) throw new RangeError('Levy and values must be positive whole dollars')
  }
}

/**
 * Residential factor for a CIP shift, rounded up to six decimals. The state
 * publishes factors at six decimals, and rounding down could fall below the
 * legal minimum: Wilmington's exact FY2027 value of 0.7575024 is set as 0.757503.
 */
export function residentialFactorMillionths(base: LevyBase, cipShift: number): bigint {
  assertBase(base)
  const s = BigInt(Math.round(cipShift * Number(SHIFT_SCALE)))
  const r = BigInt(base.residentialValue)
  const c = BigInt(base.cipValue)
  const numerator = (r + c) * SHIFT_SCALE - s * c
  if (s < 0n || numerator < 0n) throw new RangeError('Shift is outside the possible range')
  return divCeil(numerator * FACTOR_SCALE, r * SHIFT_SCALE)
}

export function classifyByFactor(base: LevyBase, factorMillionths: bigint): Classification {
  assertBase(base)
  const levy = BigInt(base.totalLevy)
  const r = BigInt(base.residentialValue)
  const c = BigInt(base.cipValue)
  const whole = (r + c) * FACTOR_SCALE
  const residentialPart = factorMillionths * r
  const cipPart = whole - residentialPart
  if (cipPart < 0n) throw new RangeError('Residential factor is outside the possible range')

  // cents per $1,000 = levy × share ÷ class value × 1,000 × 100
  const residentialRateCents = divRound(levy * residentialPart * 100_000n, whole * r)
  const cipRateCents = divRound(levy * cipPart * 100_000n, whole * c)
  const residentialLevy = divRound(levy * residentialPart, whole)

  return {
    cipShift: Number(cipPart) / Number(c * FACTOR_SCALE),
    residentialFactor: Number(factorMillionths) / Number(FACTOR_SCALE),
    residentialRateCents: Number(residentialRateCents),
    cipRateCents: Number(cipRateCents),
    residentialLevy: Number(residentialLevy),
    cipLevy: Number(levy - residentialLevy),
    residentialLevyShare: Number(residentialPart) / Number(whole),
    cipLevyShare: Number(cipPart) / Number(whole),
  }
}

export function classifyByShift(base: LevyBase, cipShift: number): Classification {
  return classifyByFactor(base, residentialFactorMillionths(base, cipShift))
}
