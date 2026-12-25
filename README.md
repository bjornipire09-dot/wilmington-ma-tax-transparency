# Wilmington Tax Receipt

An interactive site that shows Wilmington, Massachusetts taxpayers where their FY2027 property tax goes, and what different tax classification votes would mean for homes and businesses.

It runs entirely in the browser: no backend, database, accounts, tracking or API calls.

![An itemized property tax receipt for an average Wilmington home](docs/preview.png)

This is an independent project. It is not produced or endorsed by the Town of Wilmington.

**What it does**

- **Tax receipt:** splits a home or business tax bill across the town budget, to the cent, with PDF, print and share.
- **Classification simulator:** shows what a different residential and business split would mean, using the state formula.
- **Budget breakdown:** 15 categories, what is inside each, and four years of history.
- **Town comparison:** rates, bills and trends beside Reading, North Reading, Billerica, Woburn and Burlington.

Built with React, TypeScript, Vite, Tailwind CSS and Recharts.

## Run it

```bash
npm install
npm run dev       # local development
npm test          # 76 calculation and data checks
npm run build     # static site in dist/
npm run preview   # serve the built site locally
```

## Publish

Every push to `main` is tested, built and published to GitHub Pages by `.github/workflows/deploy.yml`. If a test fails, the live site stays as it was. The repository's Pages source must be set to "GitHub Actions".

Link previews need the site's full address. The workflow uses the GitHub Pages address unless a repository variable named `SITE_URL` is set (Settings → Secrets and variables → Actions → Variables). Set it after moving to a custom domain. On another host, set `SITE_URL` as a build environment variable.

To host it elsewhere, upload `dist/` to any static host. Paths are relative and routing uses the URL hash, so no server rules are needed. Opening `dist/index.html` by double-clicking will not work, because browsers block module scripts on `file://`.

## Layout

| Path | What is there |
| --- | --- |
| `src/data/*.json` | Every figure, with its source, status and date checked |
| `src/calculations/` | Pure functions in whole cents, plus tests |
| `src/components/`, `src/pages/` | Interface |
| `src/lib/` | Formatting, routing, shared property state, PDF, motion |
| `src/index.css` | Type scale, colors and every animation |
| `public/social-card.png` | Image shown when the link is shared |

## How the numbers work

**Bill:** assessed value ÷ 1,000 × rate.

**Receipt:** the bill is split by each category's share of the budget using the largest-remainder method, so the lines always add up to the bill exactly.

**Classification** (M.G.L. c. 40 § 56 and c. 58 § 1A), with levy *L* held constant:

```
R = residential value   C = business (CIP) value   T = R + C   s = CIP shift
residential factor F = (T − s·C) ÷ R        rounded up to 6 decimals, as the state publishes it
residential rate     = L·(F·R/T) ÷ R × 1,000
CIP rate             = L·(1 − F·R/T) ÷ C × 1,000
```

At the approved shift of 1.75 this gives a factor of 0.757503 and rates of $11.67 and $26.96, matching the state. Tests also check it against six communities over six years. Every rate matches within one cent except Reading's residential rate, which is 4 to 6 cents higher because of its senior exemption.

## Known gaps

- Spending detail is the Town Manager's **recommended** $157,191,688. Town Meeting reportedly approved $157,549,108. No official department schedule for that total was found online.
- The Shawsheen Tech figure is a budget allowance, not the final assessment.
- The published department amounts add up to $1 more than the published total because of rounding in the book.
- The small-business preset ($1,000,000) is an example, not an official figure.

## Updating for a new fiscal year

1. Replace the values in `wilmington-fy2027.json`, including `meta.fiscalYear`. Add the new `FYxxxx` key to every `amounts` object and to `yearBasis`.
2. Add the new year to each town in `neighboring-towns.json` and to `meta.years`. The state report links are in the `sources` block.
3. Update the expected official values in `calculations.test.ts`, then run `npm test`. It fails if departments do not reconcile or the formula does not reproduce the certified rates.
4. Update the FY2027 wording in `index.html` and replace `public/social-card.png` (also used here as `docs/preview.png`).
5. Re-read the sentences that describe FY2027 specifically: the notes in `pages/About.tsx`, `pages/Budget.tsx`, `pages/Simulator.tsx` and `pages/Home.tsx`, and `EducationalSections`.

Renaming the JSON file also means changing one import in `src/data/index.ts`.
