// Well-known verses with their text, small enough to ship with every page.
// Used for the first verse a page shows (so it is in the HTML, not loaded
// later), the verse of the day, and the embeddable widget.

import data from '@/data/passages.json'
import { VerseRef, passageOfTheDayIndex } from '@/lib/kjv'

export interface Passage {
  ref: VerseRef
  text: string
}

export const PASSAGES: Passage[] = (data.passages as [number, number, number, number, string][]).map(
  ([book, chapter, verse, end, text]) => ({
    ref: end > verse ? { book, chapter, verse, end } : { book, chapter, verse },
    text,
  })
)

/** The same passage for everyone on a given date (UTC) */
export function passageOfTheDay(date: Date = new Date()): Passage {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  return PASSAGES[passageOfTheDayIndex(utc, PASSAGES.length)]
}

/** A random well-known passage, optionally only from some books */
export function randomPassage(books?: number[]): Passage {
  const pool = books ? PASSAGES.filter((p) => books.includes(p.ref.book)) : PASSAGES
  const list = pool.length > 0 ? pool : PASSAGES
  return list[Math.floor(Math.random() * list.length)]
}
