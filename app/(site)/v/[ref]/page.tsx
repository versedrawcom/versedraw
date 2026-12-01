import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import VerseDraw from '@/components/VerseDraw'
import { bookLabel, formatRef, lastVerse, paramToRef, refToParam } from '@/lib/kjv'
import { loadVerse } from '@/lib/kjv-server'

// Built the first time someone opens a link, then kept
export const revalidate = 86400
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ ref: string }> }

function clip(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, limit - 1).trimEnd()}…`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ref = paramToRef((await params).ref)
  if (!ref) return {}
  const { text } = await loadVerse(ref)
  const reference = formatRef(ref)
  return {
    title: `${reference} (KJV)`,
    description: clip(`“${text}” ${reference}, King James Version.`, 160),
    // One page per verse would be thousands of near-empty pages to Google,
    // so these exist for sharing only
    robots: { index: false, follow: true },
    openGraph: {
      title: `${reference} (KJV)`,
      description: clip(text, 200),
      url: `/v/${refToParam(ref)}`,
      type: 'article',
    },
  }
}

export default async function SharedVersePage({ params }: Props) {
  const ref = paramToRef((await params).ref)
  if (!ref) notFound()
  const { text, chapterVerses } = await loadVerse(ref)
  if (!text) notFound()

  const first = ref.verse
  const last = lastVerse(ref)
  const from = Math.max(1, first - 3)
  const to = Math.min(chapterVerses.length, last + 3)
  const reference = formatRef(ref)

  return (
    <main>
      <section className="bg-cedar px-5 pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-2xl text-center text-paper">
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-[2.6rem]">{reference}</h1>
          <p className="mt-2 text-paper/75">Someone shared this verse with you. Draw your own below.</p>
        </div>
        <div className="mt-9 sm:mt-11">
          <VerseDraw initial={{ ref, text }} initialScope="well-known" />
        </div>
      </section>

      <section aria-labelledby="passage-heading" className="mx-auto max-w-2xl px-5 pb-20 pt-14">
        <h2 id="passage-heading" className="font-serif text-2xl font-semibold text-cedar">
          {bookLabel(ref.book)} {ref.chapter}, verses {from} to {to}
        </h2>
        <ol className="mt-4 space-y-2 font-serif text-lg leading-relaxed text-ink/85">
          {chapterVerses.slice(from - 1, to).map((verse, i) => {
            const number = from + i
            const drawn = number >= first && number <= last
            return (
              <li key={number} className={`rounded-sm px-2 py-1 ${drawn ? 'bg-brass-light/30 text-ink' : ''}`}>
                <sup className="mr-1.5 font-sans text-xs text-ink-soft">{number}</sup>
                {verse}
              </li>
            )
          })}
        </ol>
        <p className="mt-6 text-sm text-ink-soft">
          {bookLabel(ref.book)} {ref.chapter} has {chapterVerses.length} verses. Press{' '}
          <strong>Read the verses around it</strong> on the card above to read the whole chapter, or{' '}
          <Link href="/" className="text-cedar underline underline-offset-4">
            draw a new verse
          </Link>
          .
        </p>
      </section>
    </main>
  )
}
