import { Fragment, useEffect, useState } from 'react'

/** A heading whose words rise into place one after another. */
export function Words({ children }: { children: string }) {
  return children.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="word"><span style={{ animationDelay: `${i * 65}ms` }}>{word}</span></span>
    </Fragment>
  ))
}

/**
 * A figure whose digits roll into place, like a meter. Screen readers, copying and search get the plain value,
 * and the digits only ever settle on the real number.
 */
export function Roll({ children: value }: { children: string }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // Two frames, so the browser paints the starting position first.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setReady(true)) })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{value}</span>
      <span aria-hidden>
        {[...value].map((ch, i) => {
          const fromRight = value.length - i
          return /\d/.test(ch)
            ? <span key={fromRight} className="digit" style={{ '--d': ready ? ch : 0, '--i': i } as React.CSSProperties}><span className="invisible">{ch}</span></span>
            : <span key={`${ch}${fromRight}`}>{ch}</span>
        })}
      </span>
    </span>
  )
}
