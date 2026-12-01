// Reads Bible text on the server, for share pages and their preview images.
import 'server-only'
import { VerseRef, lastVerse } from '@/lib/kjv'
import { BOOK_LOADERS } from '@/lib/books.server'

export async function loadBook(book: number): Promise<string[][]> {
  const module = await BOOK_LOADERS[book]()
  return module.default
}

export async function loadVerse(ref: VerseRef): Promise<{ text: string; chapterVerses: string[] }> {
  const chapters = await loadBook(ref.book)
  const chapterVerses = chapters[ref.chapter - 1] ?? []
  const text = chapterVerses.slice(ref.verse - 1, lastVerse(ref)).join(' ')
  return { text, chapterVerses }
}
