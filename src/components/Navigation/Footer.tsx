import { FY, wilmington } from '../../data'
import { longDate } from '../../lib/format'
import { href } from '../../lib/router'
import { Container, TextLink } from '../ui'

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-line bg-canvas">
      <Container className="grid gap-6 py-10 text-sm leading-relaxed text-muted md:grid-cols-2">
        <p className="max-w-[34rem]">
          <strong className="font-semibold text-ink">Created by Bjorni Pire.</strong>{' '}
          An independent civic project. It is not produced or endorsed by the Town of Wilmington. For your actual bill, exemptions or abatements, contact the town’s{' '}
          <TextLink href="https://www.wilmingtonma.gov/">Assessors or Treasurer/Collector</TextLink>.
        </p>
        <p className="md:text-right">
          {FY} data from official town and state records, checked {longDate(wilmington.meta.lastUpdated)}.
          <br />
          <TextLink href={href('about', { section: 'sources' })}>Sources and methodology</TextLink>
        </p>
      </Container>
    </footer>
  )
}
