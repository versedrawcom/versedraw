import Link from 'next/link'
import VerseDraw from '@/components/VerseDraw'
import SavedVerses from '@/components/SavedVerses'
import SectionLinks from '@/components/SectionLinks'
import JsonLd from '@/components/JsonLd'
import { ALL_BOOKS, LOVED_VERSES, countVerses, formatRef, sharePath } from '@/lib/kjv'
import { passageOfTheDay, randomPassage } from '@/lib/passages'
import { SITE_NAME, SITE_URL } from '@/lib/site'

// A fresh first verse (and the day's verse) at most an hour old
export const revalidate = 3600

export const metadata = {
  title: { absolute: 'Random Bible Verse Generator (KJV): Draw a Verse | VerseDraw' },
  description: `Draw a random Bible verse from all ${countVerses(ALL_BOOKS).toLocaleString('en-US')} verses of the King James Version, or from well-known ones, then read the verses around it. Free, no sign-up.`,
  alternates: { canonical: '/' },
}

const faq = [
  {
    q: 'Is every verse equally likely?',
    a: `With “Whole Bible” or any part of the Bible selected, yes. Each of the ${countVerses(ALL_BOOKS).toLocaleString('en-US')} verses has the same chance, so long books like Psalms come up far more often than short ones like Jude. “Well-known verses” draws from a hand-picked list of ${LOVED_VERSES.length} verses and short passages that read well on their own.`,
  },
  {
    q: 'Which Bible translation is this?',
    a: 'The King James Version. Its text is in the public domain in the United States, so you can copy, print and share any verse you draw.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. VerseDraw is free and has no sign-up. Verses you save stay in your own browser.',
  },
  {
    q: 'Is a random verse a message picked for me?',
    a: 'Treat it as a way into Scripture, not a fortune. A verse means what it means in its passage, so read the verses around it before you apply it to your day. Many people use a random draw to find parts of the Bible they would never have opened on their own.',
  },
  {
    q: 'Can I put this on my church website?',
    a: 'Yes. The free verse widget works on WordPress, Squarespace, Wix and most other site builders. Copy the code from the widget page and paste it where you want the verse to appear.',
  },
]

export default function HomePage() {
  const first = randomPassage()
  const today = passageOfTheDay()
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: SITE_NAME,
          url: SITE_URL,
          description: 'Draw a random Bible verse from the King James Version and read the verses around it.',
          applicationCategory: 'ReferenceApplication',
          operatingSystem: 'Any',
          inLanguage: 'en',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      <section className="bg-cedar px-5 pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-2xl text-center text-paper">
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-[2.6rem] sm:leading-tight">
            Draw a random Bible verse
          </h1>
          <p className="mx-auto mt-3 max-w-md text-paper/75">
            One verse from the King James Bible, with the passage around it a tap away.
          </p>
        </div>
        <div className="mt-9 sm:mt-11">
          <VerseDraw initial={first} initialScope="well-known" />
        </div>
      </section>

      <section aria-labelledby="today-heading" className="mx-auto max-w-2xl px-5 pt-14">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="today-heading" className="font-serif text-2xl font-semibold text-cedar">
            Today&apos;s verse
          </h2>
          <p className="text-sm text-ink-soft">{dateLabel}</p>
        </div>
        <figure className="mt-4 rounded-md bg-paper px-6 py-6 shadow-[0_1px_0_#d5ddd6]">
          <blockquote className="font-serif text-xl leading-relaxed text-ink">
            <p>{today.text}</p>
          </blockquote>
          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <cite className="font-serif text-base font-semibold not-italic text-cedar">{formatRef(today.ref)}</cite>
            <Link href={sharePath(today.ref)} className="text-ink-soft underline underline-offset-4 hover:text-ink">
              Read it in its chapter
            </Link>
          </figcaption>
        </figure>
        <p className="mt-2 text-sm text-ink-soft">Everyone sees the same verse today. A new one comes at midnight UTC.</p>
      </section>

      <SavedVerses />

      <div className="reading mx-auto max-w-2xl px-5 pb-20 pt-14 leading-relaxed text-ink">
        <section aria-labelledby="parts-heading">
          <h2 id="parts-heading" className="font-serif text-2xl font-semibold text-cedar">
            Draw from one part of the Bible
          </h2>
          <SectionLinks />
        </section>

        <section aria-labelledby="how-heading" className="mt-14">
          <h2 id="how-heading" className="font-serif text-2xl font-semibold text-cedar">
            How a verse is chosen
          </h2>
          <div className="mt-3">
            <p>
              VerseDraw starts with well-known verses: {LOVED_VERSES.length} verses and short passages, from{' '}
              {formatRef(LOVED_VERSES[0])} to {formatRef(LOVED_VERSES[LOVED_VERSES.length - 1])}, that make sense on their own. Choose <strong>Whole Bible</strong> and every one of the{' '}
              {countVerses(ALL_BOOKS).toLocaleString('en-US')} verses in the King James Version can come up, with the same
              chance each time.
            </p>
            <p>
              You can also narrow the draw to the Psalms, Proverbs, the Gospels, either Testament or any single book.
              Verses you have just seen are skipped, and <strong>Previous</strong> brings back the last one if you drew past
              it too quickly.
            </p>
          </div>
        </section>

        <section aria-labelledby="context-heading" className="mt-14">
          <h2 id="context-heading" className="font-serif text-2xl font-semibold text-cedar">
            Read it in its place
          </h2>
          <div className="mt-3">
            <p>
              A single verse is a doorway, not the whole room. Press <strong>Read the verses around it</strong> to see the
              two verses before and after, then open the full chapter. A verse that starts with “For” or “Therefore” is
              finishing a thought, and a line of a psalm may sit in the middle of a prayer that turns from grief to praise.
            </p>
            <p>
              Reading this way, a random draw becomes a small Bible study: you meet a verse, then learn who said it, to
              whom and why.
            </p>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="mt-14">
          <h2 id="faq-heading" className="font-serif text-2xl font-semibold text-cedar">
            Questions
          </h2>
          <dl className="mt-4 space-y-6">
            {faq.map((item) => (
              <div key={item.q}>
                <dt className="font-semibold text-ink">{item.q}</dt>
                <dd className="mt-1 text-ink/85">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="widget-heading" className="mt-16 rounded-md bg-cedar px-6 py-8 text-paper sm:px-8">
          <h2 id="widget-heading" className="font-serif text-2xl font-semibold">
            Put a verse on your church website
          </h2>
          <p className="mt-2 max-w-lg text-paper/80">
            Add a free verse card to your church, ministry or blog site. Visitors draw a new verse with one button, and you
            choose whether it draws from the whole Bible or just the Psalms, Proverbs or Gospels.
          </p>
          <Link
            href="/add-to-your-site"
            className="mt-5 inline-block rounded-md bg-brass-light px-5 py-2.5 font-semibold text-cedar-deep no-underline hover:bg-[#e3c27e]"
          >
            Get the widget code
          </Link>
        </section>
      </div>
    </main>
  )
}
