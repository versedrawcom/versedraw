// King James Version lookup helpers for VerseDraw.
//
// The verse text lives in public/kjv/01.json ... 66.json (one file per book).
// data/kjv-index.json holds only book names and verse counts, so a verse can be
// chosen without downloading any text first. Both are produced by
// scripts/build-kjv-data.py.

import indexData from '@/data/kjv-index.json'
import lovedData from '@/data/kjv-loved-verses.json'

export interface KjvBook {
  name: string
  /** Number of verses in each chapter, in order */
  chapters: number[]
}

/**
 * One verse, or a short run of verses in one chapter.
 * book is 0-based (Genesis = 0); chapter and verse are 1-based.
 */
export interface VerseRef {
  book: number
  chapter: number
  verse: number
  /** Last verse of a passage. Left out for a single verse. */
  end?: number
}

export const KJV_BOOKS = indexData as KjvBook[]

/** Hand-picked verses and short passages that read well on their own */
export const LOVED_VERSES: VerseRef[] = (lovedData as number[][]).map(
  ([book, chapter, verse, end]) =>
    end > verse ? { book, chapter, verse, end } : { book, chapter, verse }
)

const BOOK_VERSE_TOTALS = KJV_BOOKS.map((book) =>
  book.chapters.reduce((sum, count) => sum + count, 0)
)

const range = (start: number, end: number) =>
  Array.from({ length: end - start }, (_, i) => start + i)

export const OLD_TESTAMENT = range(0, 39)
export const NEW_TESTAMENT = range(39, 66)
export const ALL_BOOKS = range(0, 66)
export const PSALMS = 18
export const PROVERBS = 19
export const GOSPELS = range(39, 43)

export function countVerses(books: number[]): number {
  return books.reduce((sum, book) => sum + BOOK_VERSE_TOTALS[book], 0)
}

export function countChapters(books: number[]): number {
  return books.reduce((sum, book) => sum + KJV_BOOKS[book].chapters.length, 0)
}

/**
 * Pick one verse from the given books. Every verse has the same chance,
 * so longer books come up more often than shorter ones.
 */
export function randomRef(books: number[], random: () => number = Math.random): VerseRef {
  let remaining = Math.floor(random() * countVerses(books))
  for (const book of books) {
    if (remaining >= BOOK_VERSE_TOTALS[book]) {
      remaining -= BOOK_VERSE_TOTALS[book]
      continue
    }
    const chapters = KJV_BOOKS[book].chapters
    for (let c = 0; c < chapters.length; c++) {
      if (remaining < chapters[c]) {
        return { book, chapter: c + 1, verse: remaining + 1 }
      }
      remaining -= chapters[c]
    }
  }
  // Only reachable if random() returns 1 or more; fall back to the last verse.
  const book = books[books.length - 1]
  const chapters = KJV_BOOKS[book].chapters
  return { book, chapter: chapters.length, verse: chapters[chapters.length - 1] }
}

export function isValidRef(ref: VerseRef): boolean {
  const book = KJV_BOOKS[ref.book]
  if (!book) return false
  const versesInChapter = book.chapters[ref.chapter - 1]
  const last = lastVerse(ref)
  return (
    Number.isInteger(ref.chapter) &&
    Number.isInteger(ref.verse) &&
    Number.isInteger(last) &&
    versesInChapter !== undefined &&
    ref.verse >= 1 &&
    last >= ref.verse &&
    last <= versesInChapter
  )
}

/** The last verse a reference covers (the verse itself for a single verse) */
export function lastVerse(ref: VerseRef): number {
  return ref.end ?? ref.verse
}

export function sameRef(a: VerseRef, b: VerseRef): boolean {
  return (
    a.book === b.book &&
    a.chapter === b.chapter &&
    a.verse === b.verse &&
    lastVerse(a) === lastVerse(b)
  )
}

/** "Psalm" for a single psalm, otherwise the book's name */
export function bookLabel(book: number): string {
  return book === PSALMS ? 'Psalm' : KJV_BOOKS[book].name
}

/** "Psalm 23:1", "1 John 4:18-19" */
export function formatRef(ref: VerseRef): string {
  const range = lastVerse(ref) > ref.verse ? `-${lastVerse(ref)}` : ''
  return `${bookLabel(ref.book)} ${ref.chapter}:${ref.verse}${range}`
}

function bookSlug(book: number): string {
  return KJV_BOOKS[book].name.toLowerCase().replace(/\s+/g, '-')
}

/** "john-3-16", "romans-8-38-39", "song-of-solomon-2-4" — used in share links */
export function refToParam(ref: VerseRef): string {
  const range = lastVerse(ref) > ref.verse ? `-${lastVerse(ref)}` : ''
  return `${bookSlug(ref.book)}-${ref.chapter}-${ref.verse}${range}`
}

export function paramToRef(param: string | null | undefined): VerseRef | null {
  if (!param) return null
  const parts = param.trim().toLowerCase().split('-')
  // The link ends in "chapter-verse" or "chapter-first-last"; whatever comes
  // before is the book. Try the longer ending first.
  for (const numbers of [3, 2]) {
    if (parts.length <= numbers) continue
    const tail = parts.slice(-numbers)
    if (!tail.every((part) => /^\d{1,3}$/.test(part))) continue
    const slug = parts.slice(0, -numbers).join('-')
    const book = KJV_BOOKS.findIndex((_, i) => bookSlug(i) === slug)
    if (book === -1) continue
    const [chapter, verse, end] = tail.map(Number)
    const ref: VerseRef =
      end !== undefined && end !== verse ? { book, chapter, verse, end } : { book, chapter, verse }
    if (isValidRef(ref)) return ref
  }
  return null
}

/**
 * The passage of the day: the same for everyone on a given calendar date,
 * working through the well-known list in a scattered order before repeating.
 */
export function passageOfTheDayIndex(date: Date, count: number = LOVED_VERSES.length): number {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  // A step that shares no factor with the list length visits every entry once per cycle
  let step = 89
  while (gcd(step, count) !== 1) step++
  return (((day * step) % count) + count) % count
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

/** Address of the file holding one book's text */
export function bookFileUrl(book: number): string {
  return `/kjv/${String(book + 1).padStart(2, '0')}.json`
}

/** Address of a share page: /v/john-3-16 */
export function sharePath(ref: VerseRef): string {
  return `/v/${refToParam(ref)}`
}

/** Books a ref belongs to, for picking which loved verses suit a section */
export function inBooks(ref: VerseRef, books: number[]): boolean {
  return books.includes(ref.book)
}
