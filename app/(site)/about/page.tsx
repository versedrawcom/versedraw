import type { Metadata } from 'next'
import Link from 'next/link'
import { ALL_BOOKS, countChapters, countVerses } from '@/lib/kjv'

export const metadata: Metadata = {
  title: 'About',
  description: 'What VerseDraw is, where its Bible text comes from and how verses are chosen.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <main className="reading mx-auto max-w-2xl px-5 pb-20 pt-12 leading-relaxed text-ink">
      <h1 className="font-serif text-3xl font-semibold text-cedar">About VerseDraw</h1>
      <div className="mt-5">
        <p>
          VerseDraw is a simple way to meet the Bible one verse at a time. Press a button, read a verse, then read the
          passage around it. It is free, it needs no account and it works on any phone or computer.
        </p>
        <p>
          The text is the King James Version: {countChapters(ALL_BOOKS).toLocaleString('en-US')} chapters and{' '}
          {countVerses(ALL_BOOKS).toLocaleString('en-US')} verses, checked against those totals when the site is built.
          The only changes from the source text are spacing fixes.
        </p>
        <p>
          When you draw from the whole Bible or from one part of it, every verse in that part has the same chance of
          coming up. The well-known list is chosen by hand from verses that make sense on their own.
        </p>
        <p>
          Churches and ministries can put VerseDraw on their own websites for free with the{' '}
          <Link href="/add-to-your-site">verse widget</Link>.
        </p>
      </div>
    </main>
  )
}
