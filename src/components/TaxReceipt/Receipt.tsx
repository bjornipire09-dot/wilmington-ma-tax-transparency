import { FY } from '../../data'
import { cents, dollars, percent } from '../../lib/format'
import { Roll } from '../Motion'
import { CLASS_LABEL, PERIODS, RECEIPT_NOTE, type ReceiptData } from '../../lib/receipt'

export function Receipt({ data, feed = false, print = false, wait = false }: { data: ReceiptData; feed?: boolean; print?: boolean; wait?: boolean }) {
  return (
    <div className={feed ? 'overflow-hidden px-3 pb-10 sm:px-6' : ''}>
      <div className={`receipt-shadow ${wait ? '[--at:1700ms]' : ''} ${feed ? 'receipt-feed' : print ? 'receipt-print' : ''}`}>
        <article aria-label="Property tax receipt" className="receipt-paper mx-auto w-full max-w-[27rem] px-5 pt-7 font-receipt text-[0.8125rem] leading-snug sm:px-7">
          <header className="text-center">
            <h2 className="text-lg font-semibold tracking-normal">PROPERTY TAX RECEIPT</h2>
            <p className="mt-1">Town of Wilmington, Massachusetts</p>
            <p>{FY} Municipal Budget</p>
          </header>
          <dl className="receipt-rule mt-5 space-y-1.5 pt-4">
            {data.address && <Row label="Address" value={data.address.replace(/ \(record.*/, '')} />}
            <Row label="Property type" value={CLASS_LABEL[data.type]} />
            <Row label="Assessed value" value={dollars(data.assessedValue)} />
            <Row label="Tax rate per $1,000" value={cents(data.rateCents)} />
          </dl>
          <table className="receipt-rule mt-4 block w-full pt-3.5">
            <caption className="sr-only">Estimated tax by budget category</caption>
            <thead className="sr-only">
              <tr><th>Category</th><th>Share of budget</th><th>Amount</th></tr>
            </thead>
            <tbody className="block space-y-[0.3125rem]">
              {data.lines.map((l) => (
                <tr key={l.id} className="grid grid-cols-[1fr_3rem_5.5rem] items-baseline gap-x-2">
                  <th scope="row" className="text-left font-normal">{l.label}</th>
                  <td className="text-right text-xs text-muted">{percent(l.share)}</td>
                  <td className="text-right">{cents(l.cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="receipt-rule mt-4 flex items-baseline justify-between gap-3 pt-4 font-semibold" aria-live="polite">
            <span>{PERIODS[data.period].total}</span>
            <span className="text-xl"><Roll>{cents(data.totalCents)}</Roll></span>
          </div>
          <p className="receipt-rule mt-4 pt-4 font-sans text-xs leading-relaxed text-muted">{RECEIPT_NOTE} Independent project, not produced by the Town.</p>
        </article>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  )
}
