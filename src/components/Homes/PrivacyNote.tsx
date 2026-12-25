import { Lock } from 'lucide-react'

/** Shown wherever someone searches or saves an address. */
export function PrivacyNote({ saved = false }: { saved?: boolean }) {
  return (
    <p className="flex gap-2 text-sm leading-relaxed text-muted">
      <Lock size={16} aria-hidden className="mt-0.5 shrink-0 text-residential" />
      <span>
        {saved
          ? <><strong className="font-semibold text-ink">We don’t record your saved homes.</strong> They are kept only in this browser, on this device. We never receive them and cannot see them. Anyone else who uses this browser could, so clear the list if you share it.</>
          : <><strong className="font-semibold text-ink">We don’t record what you search.</strong> The address list is part of the page, so the search runs on your device.</>}
      </span>
    </p>
  )
}
