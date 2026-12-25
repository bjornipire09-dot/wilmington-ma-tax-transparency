import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Home } from '../calculations/homes'
import { parseAssessedValue } from '../calculations/propertyTax'
import { FY, wilmington } from '../data'
import type { PropertyClass } from '../types/finance'
import { href, parseHash } from './router'

export type PresetId = 'average-home' | 'custom-home' | 'small-business' | 'custom-commercial'

interface PresetInfo {
  id: PresetId
  label: string
  type: PropertyClass
  value: number | null
  note: string
}

const averageHome = wilmington.tax.averageSingleFamilyValue.value
const smallBusiness = wilmington.presets.smallBusinessValue

export const PRESETS: PresetInfo[] = [
  { id: 'average-home', label: 'Average Wilmington single-family home', type: 'residential', value: averageHome, note: 'The average single-family assessed value published by the state for ' + FY + '.' },
  { id: 'custom-home', label: 'My home or other residential property', type: 'residential', value: null, note: 'Use the assessed value on your tax bill or in the assessors’ online database.' },
  { id: 'small-business', label: 'Main Street small business', type: 'commercial', value: smallBusiness.value, note: smallBusiness.note ?? '' },
  { id: 'custom-commercial', label: 'My commercial property', type: 'commercial', value: null, note: 'Commercial, industrial and personal property all pay the same rate.' },
]

interface PropertyState {
  type: PropertyClass
  preset: PresetId
  /** Last valid assessed value for each class, in whole dollars. */
  values: Record<PropertyClass, number>
  /** Text being typed. Null when the field shows the formatted value. */
  drafts: Record<PropertyClass, string | null>
  error: (type: PropertyClass) => string | null
  choosePreset: (id: PresetId) => void
  typeValue: (type: PropertyClass, text: string) => void
  finishTyping: (type: PropertyClass) => void
  reset: () => void
  /** The property the current value came from, when it was looked up. Never put in shared links. */
  home: Home | null
  chooseHome: (home: Home) => void
}

const Context = createContext<PropertyState | null>(null)
const DEFAULT_VALUES = { residential: averageHome, commercial: smallBusiness.value }
const NO_DRAFTS = { residential: null, commercial: null }

/** Read a shared receipt link such as #/receipt?type=commercial&value=900000. */
function initialFromLink() {
  const { params } = parseHash(window.location.hash)
  const type: PropertyClass = params.get('type') === 'commercial' ? 'commercial' : 'residential'
  const parsed = parseAssessedValue(params.get('value') ?? '')
  const values = parsed.ok ? { ...DEFAULT_VALUES, [type]: parsed.value } : DEFAULT_VALUES
  const match = PRESETS.find((p) => p.type === type && p.value === values[type])
  return { home: null as Home | null, type, values, preset: match?.id ?? (type === 'residential' ? 'custom-home' : 'custom-commercial') }
}

export function PropertyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialFromLink)
  const [drafts, setDrafts] = useState<Record<PropertyClass, string | null>>(NO_DRAFTS)

  const api = useMemo<PropertyState>(
    () => ({
      ...state,
      drafts,
      error: (type) => {
        const draft = drafts[type]
        if (draft === null) return null
        const parsed = parseAssessedValue(draft)
        return parsed.ok ? null : parsed.error
      },
      choosePreset: (id) => {
        const preset = PRESETS.find((p) => p.id === id)!
        setDrafts((d) => ({ ...d, [preset.type]: null }))
        setState((s) => ({
          home: null,
          type: preset.type,
          preset: id,
          values: preset.value === null ? s.values : { ...s.values, [preset.type]: preset.value },
        }))
      },
      typeValue: (type, text) => {
        setDrafts((d) => ({ ...d, [type]: text }))
        const parsed = parseAssessedValue(text)
        if (!parsed.ok) return
        setState((s) => ({
          ...s,
          home: s.type === type && s.values[type] !== parsed.value ? null : s.home,
          values: { ...s.values, [type]: parsed.value },
          preset: s.type === type ? (type === 'residential' ? 'custom-home' : 'custom-commercial') : s.preset,
        }))
      },
      finishTyping: (type) =>
        setDrafts((d) => (d[type] !== null && parseAssessedValue(d[type]).ok ? { ...d, [type]: null } : d)),
      chooseHome: (home) => {
        const type = home.taxClass
        setDrafts((d) => ({ ...d, [type]: null }))
        setState((s) => ({ home, type, preset: type === 'residential' ? 'custom-home' : 'custom-commercial', values: { ...s.values, [type]: home.value } }))
      },
      reset: () => {
        setDrafts(NO_DRAFTS)
        setState({ home: null, type: 'residential', preset: 'average-home', values: DEFAULT_VALUES })
      },
    }),
    [state, drafts],
  )
  return <Context.Provider value={api}>{children}</Context.Provider>
}

/** Puts a property on the receipt and goes there. The link keeps the value, so reloading the page does too. */
export function useOpenReceipt() {
  const { chooseHome } = useProperty()
  return (home: Home) => {
    chooseHome(home)
    window.location.hash = href('receipt', { type: home.taxClass, value: home.value, section: 'receipt' })
  }
}

export function useProperty(): PropertyState {
  const value = useContext(Context)
  if (!value) throw new Error('useProperty must be used inside PropertyProvider')
  return value
}
