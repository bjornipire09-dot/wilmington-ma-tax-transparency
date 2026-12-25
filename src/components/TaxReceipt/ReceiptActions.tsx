import { Check, Download, Printer, RotateCcw, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FY } from '../../data'
import { cents } from '../../lib/format'
import { downloadReceiptPdf } from '../../lib/pdf'
import { useProperty } from '../../lib/property'
import type { ReceiptData } from '../../lib/receipt'
import { href } from '../../lib/router'
import { Button } from '../ui'

export function ReceiptActions({ data, disabled, onReset }: { data: ReceiptData; disabled: boolean; onReset: () => void }) {
  const { reset } = useProperty()
  const [message, setMessage] = useState('')
  const [done, setDone] = useState<'pdf' | 'share' | null>(null)

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(null), 2000)
    return () => clearTimeout(timer)
  }, [done])

  async function savePdf() {
    try {
      await downloadReceiptPdf(data)
      setMessage('PDF downloaded.')
      setDone('pdf')
    } catch {
      setMessage('The PDF could not be created. Use Print and choose “Save as PDF” instead.')
    }
  }

  async function share() {
    const url = new URL(href('receipt', { type: data.type, value: data.assessedValue, ...(data.period === 'year' ? {} : { per: data.period }) }), window.location.href).toString()
    if (navigator.share) {
      try {
        await navigator.share({ title: `Wilmington ${FY} tax receipt`, text: `Where ${cents(data.totalCents)} ${data.period === 'year' ? '' : `a ${data.period} `}in Wilmington property tax goes`, url })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied. It opens this same receipt, including the assessed value.')
      setDone('share')
    } catch {
      setMessage(`Copy this link: ${url}`)
    }
  }

  return (
    <div className="no-print">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="primary" onClick={savePdf} disabled={disabled}>{done === 'pdf' ? <Check size={18} aria-hidden className="pop" /> : <Download size={18} aria-hidden />} Download PDF</Button>
        <Button onClick={() => window.print()} disabled={disabled}><Printer size={18} aria-hidden /> Print</Button>
        <Button onClick={share} disabled={disabled}>{done === 'share' ? <Check size={18} aria-hidden className="pop" /> : <Share2 size={18} aria-hidden />} Share</Button>
        <Button onClick={() => { reset(); onReset(); setMessage('') }}><RotateCcw size={18} aria-hidden /> Start over</Button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm break-words text-muted">{message}</p>
    </div>
  )
}
