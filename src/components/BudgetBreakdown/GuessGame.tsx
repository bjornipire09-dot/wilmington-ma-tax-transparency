import { useId, useState } from 'react'
import { FY, wilmington } from '../../data'
import { Button, SectionHeading } from '../ui'

const total = wilmington.budget.total.value
const QUESTIONS = ['schools', 'benefits', 'police', 'debt', 'dpw']
  .flatMap((id) => wilmington.budget.categories.filter((c) => c.id === id))
  .map((c) => ({ label: c.label, answer: Math.round((c.amounts[FY] / total) * 100), exact: (c.amounts[FY] / total) * 100 }))
const MAX = 60

function verdict(off: number) {
  return off === 0 ? 'Exactly right.' : off <= 2 ? 'Very close.' : off <= 7 ? 'Not far off.' : 'Quite a gap.'
}

export function GuessGame() {
  const id = useId()
  const [round, setRound] = useState(0)
  const [guess, setGuess] = useState(20)
  const [offs, setOffs] = useState<number[]>([])
  const shown = offs.length > round
  const done = round >= QUESTIONS.length
  const q = QUESTIONS[Math.min(round, QUESTIONS.length - 1)]
  const average = offs.length ? offs.reduce((a, b) => a + b, 0) / offs.length : 0

  return (
    <section data-reveal className="mt-16 border-t border-line pt-12" aria-labelledby="game">
      <SectionHeading id="game" title="Think you know the budget?"><p>Five quick guesses. How much of every $100 goes to each service?</p></SectionHeading>
      <div className="on-dark mt-6 rounded-xl p-6 sm:p-9">
        {done ? (
          <div className="swap" role="status">
            <p className="text-heading font-semibold">You were off by ${average.toFixed(1)} on average.</p>
            <p className="mt-2 text-muted">{average <= 3 ? 'You could sit on the Finance Committee.' : average <= 8 ? 'A good feel for where the money goes.' : 'Now you know. Try again?'}</p>
            <Button className="mt-6" onClick={() => { setRound(0); setOffs([]); setGuess(20) }}>Play again</Button>
          </div>
        ) : (
          <div key={round} className="swap">
            <p className="text-sm text-muted">Question {round + 1} of {QUESTIONS.length}</p>
            <label htmlFor={id} className="mt-1 block text-heading font-semibold">{q.label}</label>
            <p className="mt-4 text-[3rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">${guess}<span className="ml-2 text-base font-normal tracking-normal text-muted">of every $100</span></p>
            <input id={id} type="range" className="range mt-4" min={0} max={MAX} value={guess} disabled={shown} onChange={(e) => setGuess(Number(e.target.value))} aria-valuetext={`$${guess} of every $100`} style={{ '--fill': `${(guess / MAX) * 100}%` } as React.CSSProperties} />
            <div className="mt-3 min-h-16" role="status">
              {shown && (
                <div className="swap">
                  <div aria-hidden className="h-3 rounded-r-sm bg-canvas"><div className="grow-in h-full rounded-r-sm bg-[#36c79c]" style={{ width: `${(q.exact / MAX) * 100}%` }} /></div>
                  <p className="mt-2 text-lead"><strong className="font-semibold">${q.exact.toFixed(2)}.</strong> {verdict(Math.abs(guess - q.answer))}</p>
                </div>
              )}
            </div>
            {shown
              ? <Button className="mt-2" onClick={() => { setRound(round + 1); setGuess(20) }}>{round + 1 === QUESTIONS.length ? 'See how I did' : 'Next question'}</Button>
              : <Button className="mt-2" onClick={() => setOffs([...offs, Math.abs(guess - q.answer)])}>Lock in my guess</Button>}
          </div>
        )}
      </div>
    </section>
  )
}
