import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import VerseDraw from '@/components/VerseDraw'
import SectionLinks from '@/components/SectionLinks'
import JsonLd from '@/components/JsonLd'
import { countChapters, countVerses } from '@/lib/kjv'
import { randomPassage } from '@/lib/passages'
import { SECTION_PAGES, sectionBySlug } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return SECTION_PAGES.map((page) => ({ section: page.slug }))
}

type Props = { params: Promise<{ section: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = sectionBySlug((await params).section)
  if (!page) return {}
  return {
    title: { absolute: `${page.title} | VerseDraw` },
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: page.title, description: page.description, url: `/${page.slug}` },
  }
}

export default async function SectionPage({ params }: Props) {
  const page = sectionBySlug((await params).section)
  if (!page) notFound()

  const first = randomPassage(page.books)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VerseDraw', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: page.navLabel, item: `${SITE_URL}/${page.slug}` },
          ],
        }}
      />

      <section className="bg-cedar px-5 pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-2xl text-center text-paper">
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-[2.6rem] sm:leading-tight">{page.h1}</h1>
          <p className="mx-auto mt-3 max-w-md text-paper/75">{page.intro}</p>
        </div>
        <div className="mt-9 sm:mt-11">
          <VerseDraw initial={first} initialScope={page.scope} />
        </div>
      </section>

      <div className="reading mx-auto max-w-2xl px-5 pb-20 pt-14 leading-relaxed text-ink">
        <section aria-labelledby="reading-heading">
          <h2 id="reading-heading" className="font-serif text-2xl font-semibold text-cedar">
            {page.readingHeading}
          </h2>
          <div className="mt-3">
            {page.reading.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section aria-labelledby="table-heading" className="mt-14">
          <h2 id="table-heading" className="font-serif text-2xl font-semibold text-cedar">
            {page.tableHeading}
          </h2>
          <table className="mt-4 w-full border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="border-b-2 border-cedar/30 text-sm text-ink-soft">
                <th scope="col" className="py-2 pr-4 font-semibold">Part</th>
                <th scope="col" className="py-2 pr-4 font-semibold">What it holds</th>
                <th scope="col" className="py-2 text-right font-semibold">Verses</th>
              </tr>
            </thead>
            <tbody>
              {page.rows.map((row) => (
                <tr key={row.name} className="border-b border-sage-line align-top">
                  <th scope="row" className="py-2.5 pr-4 font-serif text-base font-semibold text-ink">
                    {row.name}
                  </th>
                  <td className="py-2.5 pr-4 text-ink/85">{row.detail}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.verses.toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="text-sm text-ink-soft">
                <td className="pt-3" colSpan={2}>
                  {countChapters(page.books).toLocaleString('en-US')} chapters in all
                </td>
                <td className="pt-3 text-right font-semibold tabular-nums text-ink">
                  {countVerses(page.books).toLocaleString('en-US')}
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section aria-labelledby="more-heading" className="mt-14">
          <h2 id="more-heading" className="font-serif text-2xl font-semibold text-cedar">
            Draw from somewhere else
          </h2>
          <SectionLinks exclude={page.slug} />
        </section>

        <p className="mt-12 text-ink/85">
          Run a church or ministry site? <Link href={`/add-to-your-site?scope=${page.scope}`}>Add the free VerseDraw widget</Link>{' '}
          and set it to draw from {page.fromPhrase}.
        </p>
      </div>
    </main>
  )
}
