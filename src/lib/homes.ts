import { useEffect, useState } from 'react'
import { propertyTaxCents } from '../calculations/propertyTax'
import { readHomes, type Home, type HomesFile } from '../calculations/homes'
import { wilmington } from '../data'

export interface HomesData {
  homes: Home[]
  byId: Map<string, Home>
  valueYear: string
  width: number
  height: number
}

let pending: Promise<HomesData> | null = null

/** The records ship with the site as one file. It is only downloaded when a search or map needs it. */
export function loadHomes(): Promise<HomesData> {
  pending ??= import('../data/homes.json').then(({ default: file }) => {
    const homes = readHomes(file as HomesFile)
    return { homes, byId: new Map(homes.map((h) => [h.id, h])), valueYear: `FY${file.valueYear}`, width: file.width, height: file.height }
  }).catch((e) => { pending = null; throw e })
  return pending
}

export function useHomes(enabled = true) {
  const [data, setData] = useState<HomesData | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let live = true
    loadHomes().then((d) => live && setData(d), () => live && setFailed(true))
    return () => { live = false }
  }, [enabled])
  return { data, failed }
}

const { residentialRateCents, cipRateCents } = wilmington.tax
export const homeTaxCents = (h: Home) => propertyTaxCents(h.value, h.taxClass === 'residential' ? residentialRateCents.value : cipRateCents.value)
