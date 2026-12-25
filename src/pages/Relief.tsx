import { Check } from 'lucide-react'
import { useState } from 'react'
import { PROGRAMS, type AgeBand, type Answers } from '../components/Relief/programs'
import { ButtonLink, Container, PageHeader, SectionHeading, Segmented, SourceLink, TextLink } from '../components/ui'
import { FY } from '../data'
import { href } from '../lib/router'

const AGES: { value: AgeBand; label: string }[] = [{ value: 'under60', label: 'Under 60' }, { value: '60', label: '60 to 64' }, { value: '65', label: '65 to 69' }, { value: '70', label: '70 or older' }]
const CHECKS: { key: 'veteran' | 'spouse' | 'blind'; label: string }[] = [
  { key: 'veteran', label: 'Veteran with a service-related disability or certain medals, or the widow of one' },
  { key: 'spouse', label: 'Surviving spouse, or a minor whose parent has died' },
  { key: 'blind', label: 'Legally blind' },
]

export default function Relief() {
  const [answers, setAnswers] = useState<Answers>({ age: 'under60', veteran: false, spouse: false, blind: false })
  const fits = PROGRAMS.filter((p) => p.fits(answers))
  const others = PROGRAMS.filter((p) => !p.fits(answers))

  return (
    <Container>
      <PageHeader title="Ways to lower your bill">
        <p>Wilmington and the state have programs that cut, postpone or refund property tax. Answer for anyone who owns and lives in the home to see which are worth checking.</p>
      </PageHeader>

      <div className="grid items-start gap-10 lg:grid-cols-[21rem_1fr] lg:gap-14">
        <form className="form-enter space-y-6 rounded-xl bg-canvas p-5 sm:p-6 lg:sticky lg:top-24" onSubmit={(e) => e.preventDefault()}>
          <div>
            <p className="mb-1.5 font-semibold">Oldest owner’s age</p>
            <Segmented label="Oldest owner’s age" value={answers.age} onChange={(age) => setAnswers({ ...answers, age })} options={AGES} />
          </div>
          <fieldset>
            <legend className="font-semibold">Does any of this apply?</legend>
            <div className="mt-2 space-y-2">
              {CHECKS.map((c) => (
                <label key={c.key} className="flex cursor-pointer gap-3 rounded-lg border border-line bg-paper p-3 text-ui transition-colors hover:border-context has-checked:border-residential has-checked:bg-residential-soft">
                  <input type="checkbox" className="mt-0.5 size-4.5 shrink-0 accent-residential" checked={answers[c.key]} onChange={(e) => setAnswers({ ...answers, [c.key]: e.target.checked })} />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm leading-relaxed text-muted">Your answers are not saved or sent anywhere. They disappear when you leave this page.</p>
        </form>

        <div>
          <p role="status" className="text-lead font-semibold">{fits.length === 0 ? 'None of the programs match these answers.' : fits.length === 1 ? '1 program is worth checking.' : `${fits.length} programs are worth checking.`}</p>
          {fits.length === 0 && <p className="mt-2 max-w-text leading-relaxed text-muted">Most are for people aged 60 or older, veterans, surviving spouses or people who are blind. If you think your home’s value is wrong, see <TextLink href={href('relief', { section: 'abatement' })}>asking for an abatement</TextLink> below.</p>}
          <ul className="mt-4 space-y-4">
            {fits.map((p) => (
              <li key={p.id} className="swap rounded-xl border border-line p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2 className="flex items-center gap-2 text-subheading"><Check size={19} aria-hidden className="pop text-residential" />{p.name}</h2>
                  <p className="font-semibold">{p.amount}</p>
                </div>
                <p className="mt-2 leading-relaxed">{p.what}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-ui leading-relaxed text-muted">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
                <p className="mt-3 text-ui"><span className="font-semibold">{p.how}.</span> <span className="text-muted">{p.law}</span></p>
              </li>
            ))}
          </ul>
          {others.length > 0 && (
            <div className="mt-8">
              <h2 className="text-subheading">Other programs</h2>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {others.map((p) => <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3"><span>{p.name}</span><span className="text-muted">{p.amount}</span></li>)}
              </ul>
            </div>
          )}
          <p className="mt-5 max-w-text text-sm leading-relaxed text-muted">From the Board of Assessors’ <SourceLink id="relief">{FY} summary of tax relief programs</SourceLink>. This is a guide, not a decision: limits change every year and some programs cannot be combined, so confirm with the Assessors at 978-658-3675. <SourceLink id="reliefForms">Application forms</SourceLink></p>
        </div>
      </div>

      <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="abatement">
        <SectionHeading id="abatement" title="If you think your assessed value is wrong">
          <p>You can ask the Board of Assessors for an abatement, which is a correction that lowers your tax.</p>
        </SectionHeading>
        <ol data-reveal="stagger" className="mt-6 max-w-text space-y-5">
          {[
            ['Check the facts', <>Look up your home in the <TextLink href="https://gis.vgsi.com/wilmingtonma/">assessors’ database</TextLink>. Wrong size, bedrooms or condition are the simplest errors to fix.</>],
            ['Compare with similar homes', <>{FY} values reflect the market on January 1, 2026, so sales from around then are the best evidence. <TextLink href={href('homes')}>Find a home</TextLink> shows how yours compares.</>],
            ['Apply on time', <>State law sets the deadline as the due date of the first actual bill for the year, meaning the first bill that uses the new tax rate. Check the date on your bill, because late applications cannot be accepted. (<SourceLink id="mgl59s59">State law</SourceLink>)</>],
            ['Keep paying', <>Applying does not pause the bill. If the Assessors agree, you receive a credit.</>],
          ].map(([title, body], i) => (
            <li key={i} className="grid grid-cols-[2rem_1fr]"><span aria-hidden className="font-semibold text-muted">{i + 1}.</span><div><p className="font-semibold">{title}</p><p className="mt-0.5 leading-relaxed text-muted">{body}</p></div></li>
          ))}
        </ol>
        <ButtonLink href={href('homes')} className="mt-7">Compare my home</ButtonLink>
      </section>
    </Container>
  )
}
