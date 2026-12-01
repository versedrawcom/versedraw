'use client'

import Link from 'next/link'
import { formatRef, refToParam, sharePath } from '@/lib/kjv'
import { toggleFavorite, useFavorites } from '@/lib/saved'

/** Verses this visitor saved, kept only in their own browser */
export default function SavedVerses() {
  const saved = useFavorites()
  if (saved.length === 0) return null

  return (
    <section aria-labelledby="saved-heading" className="mx-auto max-w-2xl px-5 pt-14">
      <h2 id="saved-heading" className="font-serif text-2xl font-semibold text-cedar">
        Your saved verses
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Kept in this browser only. Nothing is sent to us.</p>
      <ul className="mt-4 divide-y divide-sage-line border-y border-sage-line">
        {saved.map((ref) => (
          <li key={refToParam(ref)} className="flex items-center justify-between gap-4 py-2.5">
            <Link href={sharePath(ref)} className="font-serif text-lg text-ink hover:text-cedar hover:underline">
              {formatRef(ref)}
            </Link>
            <button
              type="button"
              onClick={() => toggleFavorite(ref)}
              className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
              aria-label={`Remove ${formatRef(ref)} from saved verses`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
