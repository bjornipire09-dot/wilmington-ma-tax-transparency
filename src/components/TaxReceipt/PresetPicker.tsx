import { dollars } from '../../lib/format'
import { PRESETS, useProperty } from '../../lib/property'

export function PresetPicker() {
  const { preset, choosePreset, values } = useProperty()
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Property</legend>
      <div className="mt-1.5 divide-y divide-line overflow-hidden rounded-lg border border-line">
        {PRESETS.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 bg-paper px-3.5 py-3 transition-colors hover:bg-canvas has-checked:bg-canvas has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name="preset" checked={preset === p.id} onChange={() => choosePreset(p.id)} className="size-4 shrink-0 accent-ink outline-none" />
            <span className={`grow text-[0.9375rem] ${preset === p.id ? 'font-semibold' : ''}`}>{p.label}</span>
            <span className="text-sm text-muted">{p.value !== null ? dollars(p.value) : preset === p.id ? dollars(values[p.type]) : ''}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
