import { FY, wilmington } from '../data'
import { cents, dollars, longDate, percent } from './format'
import { CLASS_LABEL, PERIODS, RECEIPT_NOTE, type ReceiptData } from './receipt'

/** Draw the receipt as a one-page Letter PDF with real, selectable text. */
export async function downloadReceiptPdf(r: ReceiptData): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const left = 156
  const right = 456
  const mid = (left + right) / 2
  let y = 74

  const text = (s: string, x: number, size: number, opts: { bold?: boolean; align?: 'left' | 'center' | 'right'; grey?: boolean } = {}) => {
    doc.setFont('courier', opts.bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(opts.grey ? '#556171' : '#16202c')
    doc.text(s, x, y, { align: opts.align ?? 'left' })
  }
  const row = (label: string, value: string, bold = false, size = 9) => {
    text(label, left, size, { bold })
    text(value, right, size, { bold, align: 'right' })
    y += size + 7
  }
  const rule = () => {
    doc.setDrawColor('#9aa5b1')
    doc.setLineDashPattern([3, 2], 0)
    doc.line(left, y - 6, right, y - 6)
    y += 10
  }

  text('PROPERTY TAX RECEIPT', mid, 15, { bold: true, align: 'center' })
  y += 18
  text('Town of Wilmington, Massachusetts', mid, 9, { align: 'center' })
  y += 13
  text(`${FY} Municipal Budget`, mid, 9, { align: 'center' })
  y += 24
  rule()
  if (r.address) row('Address', r.address.replace(/ \(record.*/, ''))
  row('Property type', CLASS_LABEL[r.type])
  row('Assessed value', dollars(r.assessedValue))
  row('Tax rate per $1,000', cents(r.rateCents))
  y += 2
  rule()
  for (const line of r.lines) {
    text(line.label, left, 8.5)
    text(percent(line.share), right - 72, 8.5, { align: 'right', grey: true })
    text(cents(line.cents), right, 8.5, { align: 'right' })
    y += 16.5
  }
  y += 4
  rule()
  y += 4
  row(PERIODS[r.period].total, cents(r.totalCents), true, 12)
  y += 4
  rule()
  doc.setFont('courier', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor('#556171')
  const note = [
    ...doc.splitTextToSize(RECEIPT_NOTE, right - left),
    '',
    ...doc.splitTextToSize(
      `Rate: Mass. Division of Local Services. Budget: Town of Wilmington, ${dollars(wilmington.budget.total.value)} recommended. Data as of ${longDate(wilmington.meta.lastUpdated)}. Independent project, not produced by the Town.`,
      right - left,
    ),
  ]
  doc.text(note, left, y)
  const bottom = y + note.length * 8.7 + 14
  doc.setLineDashPattern([], 0)
  doc.setDrawColor('#c5ccd4')
  doc.rect(left - 28, 40, right - left + 56, bottom - 40)
  doc.setProperties({ title: `Wilmington ${FY} property tax receipt (illustration)` })
  doc.save(`wilmington-${FY.toLowerCase()}-tax-receipt.pdf`)
}
