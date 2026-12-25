import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { wilmington } from '../data'
import { Words } from './Motion'
import { useMarker } from '../lib/motion'
import type { FigureStatus } from '../types/finance'

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-ui font-semibold transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45'
const variants = {
  primary: `${buttonBase} bg-ink text-white hover:bg-[#2b3a4b]`,
  secondary: `${buttonBase} border border-[#c5ccd4] bg-paper text-ink hover:border-ink`,
}

export function Button({ variant = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button type="button" className={`${variants[variant]} ${className}`} {...props} />
}

export function ButtonLink({ variant = 'secondary', className = '', href, children }: { variant?: keyof typeof variants; className?: string; href: string; children: ReactNode }) {
  return <a href={href} className={`${variants[variant]} ${className}`}>{children}</a>
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1160px] px-5 sm:px-8 ${className}`}>{children}</div>
}

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="no-print max-w-text pt-10 pb-8 sm:pt-14">
      <h1 className="text-title"><Words>{title}</Words></h1>
      <div className="rise [--at:180ms] mt-4 text-lead text-muted">{children}</div>
    </header>
  )
}

export function SectionHeading({ title, children, id }: { title: string; children?: ReactNode; id?: string }) {
  return (
    <div className="max-w-text">
      <h2 id={id} className="scroll-mt-24 text-heading">{title}</h2>
      {children && <div className="mt-2 leading-relaxed text-muted">{children}</div>}
    </div>
  )
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith('http')
  return (
    <a href={href} className="font-medium text-accent underline decoration-accent/35 underline-offset-[3px] transition-colors hover:decoration-accent" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}

/** Links a figure to the document it came from. */
export function SourceLink({ id, children }: { id: string; children?: ReactNode }) {
  const source = wilmington.sources[id]
  return source ? <TextLink href={source.url}>{children ?? source.title}</TextLink> : null
}

const STATUS_LABEL: Record<FigureStatus, string> = {
  official: 'Official figure',
  reported: 'Reported in the press',
  calculated: 'Calculated',
  estimated: 'Example value',
  unavailable: 'Not available',
}

export function StatusNote({ status }: { status: FigureStatus }) {
  return <span className="whitespace-nowrap">{STATUS_LABEL[status]}</span>
}

export interface Option<T extends string> {
  value: T
  label: string
}

/** A small set of mutually exclusive choices. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const { ref, box } = useMarker<HTMLDivElement>('[aria-pressed=true]', value)
  return (
    <div ref={ref} role="group" aria-label={label} className="relative inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-canvas p-1 ring-1 ring-line ring-inset">
      {box && <span aria-hidden className="marker absolute rounded-md bg-paper shadow-sm ring-1 ring-ink/8" style={box} />}
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`relative min-h-9 rounded-md px-3 text-sm font-medium transition-colors ${o.value === value ? 'text-ink' : 'text-muted hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Every chart has its numbers available as a table. */
export function DataTable({ summary, head, rows }: { summary: string; head: string[]; rows: string[][] }) {
  return (
    <details className="group mt-4 text-sm">
      <summary className="inline-block py-2 font-medium text-accent underline decoration-accent/35 underline-offset-[3px]">{summary}</summary>
      <div className="relative mt-2 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse">
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={h} scope="col" className={`border-b border-ink/40 py-2 font-semibold ${i ? 'pl-4 text-right' : 'text-left'}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-line">
                {r.map((cell, i) =>
                  i ? <td key={i} className="py-2 pl-4 text-right">{cell}</td> : <th key={i} scope="row" className="py-2 text-left font-medium">{cell}</th>,
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
