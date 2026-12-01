'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  KJV_BOOKS,
  LOVED_VERSES,
  VerseRef,
  bookFileUrl,
  bookLabel,
  formatRef,
  lastVerse,
  randomRef,
  refToParam,
  sameRef,
  sharePath,
} from '@/lib/kjv'
import { SCOPES, ScopeId, scopeById } from '@/lib/sections'
import { toggleFavorite, useFavorites } from '@/lib/saved'
import { track } from '@/lib/track'
import { speakableText, spokenReference, useSpeech } from '@/lib/speech'

type Selection = { kind: 'scope'; id: ScopeId } | { kind: 'book'; book: number }

interface Shown {
  ref: VerseRef
  text: string
}

type Around = 'closed' | 'near' | 'chapter'

export interface VerseDrawProps {
  /** Verse rendered on the server, so the page has real text before any script runs */
  initial: Shown
  initialScope?: ScopeId
  /** "embed" is the compact widget for other people's sites */
  variant?: 'page' | 'embed'
  /** Hide the "draw from" picker (section pages keep it, the widget does not) */
  showPicker?: boolean
  /** Address of this site, for links that must work from inside someone else's page */
  siteUrl?: string
}

function pick(selection: Selection, avoid?: VerseRef): VerseRef {
  const draw = (): VerseRef => {
    if (selection.kind === 'book') return randomRef([selection.book])
    const scope = scopeById(selection.id)
    if (!scope.books) return LOVED_VERSES[Math.floor(Math.random() * LOVED_VERSES.length)]
    return randomRef(scope.books)
  }
  let ref = draw()
  for (let i = 0; avoid && sameRef(ref, avoid) && i < 6; i++) ref = draw()
  return ref
}

/** Smaller type for long passages so the card keeps its shape */
function verseSize(text: string, compact: boolean): string {
  if (compact) {
    return text.length > 260 ? 'text-lg leading-relaxed' : 'text-xl leading-relaxed sm:text-2xl sm:leading-snug'
  }
  if (text.length > 420) return 'text-xl leading-relaxed sm:text-2xl sm:leading-relaxed'
  if (text.length > 220) return 'text-2xl leading-snug sm:text-[1.75rem] sm:leading-snug'
  return 'text-[1.65rem] leading-snug sm:text-[2.15rem] sm:leading-[1.3]'
}

export default function VerseDraw({
  initial,
  initialScope = 'well-known',
  variant = 'page',
  showPicker = true,
  siteUrl = '',
}: VerseDrawProps) {
  const compact = variant === 'embed'
  const [selection, setSelection] = useState<Selection>({ kind: 'scope', id: initialScope })
  const [current, setCurrent] = useState<Shown>(initial)
  const [drawCount, setDrawCount] = useState(0)
  const [history, setHistory] = useState<Shown[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<VerseRef | null>(null)
  const [around, setAround] = useState<Around>('closed')
  const [chapter, setChapter] = useState<{ key: string; verses: string[] } | null>(null)
  const [notice, setNotice] = useState('')

  const saved = useFavorites()
  const speech = useSpeech()
  const books = useRef(new Map<number, Promise<string[][]>>())
  const latest = useRef(0)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const drawButton = useRef<HTMLButtonElement>(null)

  const loadBook = useCallback(
    (book: number): Promise<string[][]> => {
      const cached = books.current.get(book)
      if (cached) return cached
      const request = fetch(`${siteUrl}${bookFileUrl(book)}`)
        .then((res) => {
          if (!res.ok) throw new Error(`Book ${book + 1} did not load`)
          return res.json() as Promise<string[][]>
        })
        .catch((error) => {
          books.current.delete(book)
          throw error
        })
      books.current.set(book, request)
      return request
    },
    [siteUrl]
  )

  const flash = (message: string) => {
    setNotice(message)
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 2600)
  }

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
  }, [])

  const show = useCallback(
    async (ref: VerseRef, previous: Shown) => {
      const id = ++latest.current
      setBusy(true)
      try {
        const chapters = await loadBook(ref.book)
        const verses = chapters[ref.chapter - 1]
        const text = verses?.slice(ref.verse - 1, lastVerse(ref)).join(' ')
        if (!text) throw new Error('Verse missing')
        if (id !== latest.current) return
        if (!sameRef(previous.ref, ref)) setHistory((items) => [...items.slice(-29), previous])
        setCurrent({ ref, text })
        setChapter({ key: `${ref.book}-${ref.chapter}`, verses })
        setAround('closed')
        setFailed(null)
        setDrawCount((count) => count + 1)
      } catch {
        if (id === latest.current) setFailed(ref)
      } finally {
        if (id === latest.current) setBusy(false)
      }
    },
    [loadBook]
  )

  const draw = useCallback(
    (from: Selection = selection) => {
      if (!compact) {
        track('draw_verse', {
          draw_from: from.kind === 'book' ? KJV_BOOKS[from.book].name : scopeById(from.id).label,
        })
      }
      void show(pick(from, current.ref), current)
    },
    [selection, current, show, compact]
  )

  // Space or N draws again, unless the visitor is typing or using a control
  useEffect(() => {
    if (compact) return
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement
      if (target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return
      if (event.key === ' ' || event.key === 'n' || event.key === 'N') {
        event.preventDefault()
        draw()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [compact, draw])

  const choose = (next: Selection) => {
    setSelection(next)
    draw(next)
  }

  const previous = () => {
    const last = history[history.length - 1]
    if (!last) return
    latest.current++
    setBusy(false)
    setHistory((items) => items.slice(0, -1))
    setCurrent(last)
    setAround('closed')
    setFailed(null)
    setDrawCount((count) => count + 1)
  }

  const openAround = async (view: Around) => {
    if (view === 'closed') {
      setAround('closed')
      return
    }
    const key = `${current.ref.book}-${current.ref.chapter}`
    if (chapter?.key !== key) {
      try {
        const chapters = await loadBook(current.ref.book)
        setChapter({ key, verses: chapters[current.ref.chapter - 1] ?? [] })
      } catch {
        flash('The chapter did not load. Check your connection and try again.')
        return
      }
    }
    setAround(view)
  }

  const reference = formatRef(current.ref)
  const quote = `“${current.text}” ${reference} (KJV)`
  const shareUrl = () => `${siteUrl || window.location.origin}${sharePath(current.ref)}`

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text)
      flash(done)
    } catch {
      flash('This browser blocked copying. Select the verse and copy it by hand.')
    }
  }

  const share = async () => {
    track('share_verse', { verse: reference })
    const url = shareUrl()
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: reference, text: quote, url })
      } catch {
        // Share sheet closed
      }
      return
    }
    void copy(`${quote}\n${url}`, 'Verse and link copied')
  }

  // A new verse on screen ends any reading of the old one
  const { stop: stopSpeech } = speech
  useEffect(() => {
    stopSpeech()
  }, [current, stopSpeech])

  const listen = () => {
    if (speech.speaking) {
      speech.stop()
      return
    }
    track('listen_verse', { verse: reference })
    speech.speak(`${spokenReference(current.ref)} ${speakableText(current.text)}`)
  }

  const isSaved = saved.some((ref) => sameRef(ref, current.ref))
  const save = () => {
    const ok = toggleFavorite(current.ref)
    if (!ok) flash('This browser would not save the verse.')
    else flash(isSaved ? 'Removed from your saved verses' : 'Saved on this device')
  }

  // Verses around the drawn one: two either side, or the whole chapter
  const chapterReady = chapter?.key === `${current.ref.book}-${current.ref.chapter}`
  const all = chapterReady ? chapter.verses : []
  const first = current.ref.verse
  const last = lastVerse(current.ref)
  const from = around === 'chapter' ? 1 : Math.max(1, first - 2)
  const to = around === 'chapter' ? all.length : Math.min(all.length, last + 2)
  const versesInChapter = KJV_BOOKS[current.ref.book].chapters[current.ref.chapter - 1]
  const hasMore = versesInChapter > last - first + 1
  const wholeChapter = from === 1 && to === all.length

  const selectedBook = selection.kind === 'book' ? selection.book : null
  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm transition ${
      active
        ? 'bg-paper text-cedar font-semibold'
        : 'text-paper/80 ring-1 ring-inset ring-paper/25 hover:ring-paper/60 hover:text-paper'
    }`
  const plainButton =
    'rounded-md px-3 py-2 text-sm font-medium text-paper/85 transition hover:bg-cedar-soft hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent'

  return (
    <div className={compact ? '' : 'mx-auto max-w-2xl'}>
      {/* The deck: two cards peeking out behind the one on top */}
      <div className="relative">
        {!compact && (
          <>
            <div aria-hidden="true" className="absolute inset-x-3 -bottom-2 top-3 rotate-[1.4deg] rounded-md bg-paper-edge/90" />
            <div aria-hidden="true" className="absolute inset-x-2 -bottom-1 top-2 -rotate-[0.9deg] rounded-md bg-paper-edge" />
          </>
        )}

        <div
          className={`relative rounded-md bg-paper text-ink ${compact ? 'p-2' : 'p-2.5 sm:p-3'} ${
            compact ? 'shadow-[0_1px_0_#ddd5c2]' : 'shadow-[0_1px_0_#ddd5c2,0_28px_50px_-28px_rgba(6,18,14,0.75)]'
          }`}
        >
          <div className={`rounded-[3px] border border-brass/35 ${compact ? 'px-4 py-6' : 'px-5 py-10 sm:px-12 sm:py-14'}`}>
            <figure
              key={`${refToParam(current.ref)}-${drawCount}`}
              aria-live="polite"
              className={`text-center ${drawCount > 0 ? 'draw-in' : ''} ${busy ? 'opacity-60 transition-opacity' : ''}`}
            >
              <blockquote className={`font-serif text-ink ${verseSize(current.text, compact)}`}>
                <p>{current.text}</p>
              </blockquote>
              <figcaption className="mt-6">
                <cite className="block font-serif text-lg font-semibold not-italic text-cedar">{reference}</cite>
                <span className="mt-0.5 block text-xs text-ink-soft">King James Version</span>
              </figcaption>
            </figure>

            {failed && (
              <div role="alert" className="mt-6 text-center text-sm text-red-800">
                That verse did not load. Check your connection, then{' '}
                <button type="button" className="font-semibold underline" onClick={() => void show(failed, current)}>
                  try again
                </button>
                .
              </div>
            )}

            {!compact && hasMore && (
              <div className="mt-8 border-t border-paper-edge pt-5 text-center">
                {around === 'closed' ? (
                  <button
                    type="button"
                    onClick={() => void openAround('near')}
                    aria-expanded="false"
                    aria-controls="around"
                    className="text-sm font-medium text-cedar underline decoration-brass/60 underline-offset-4 hover:decoration-brass"
                  >
                    Read the verses around it
                  </button>
                ) : (
                  <div id="around" className="unfold text-left">
                    <p className="mb-3 text-sm font-semibold text-ink-soft">
                      {bookLabel(current.ref.book)} {current.ref.chapter}
                      {wholeChapter ? '' : `, verses ${from} to ${to}`}
                    </p>
                    <ol className="space-y-1.5 font-serif text-[1.075rem] leading-relaxed text-ink/85">
                      {all.slice(from - 1, to).map((text, i) => {
                        const number = from + i
                        const drawn = number >= first && number <= last
                        return (
                          <li key={number} className={`rounded-sm px-2 py-0.5 ${drawn ? 'bg-brass-light/30 text-ink' : ''}`}>
                            <sup className="mr-1.5 font-sans text-[0.7rem] text-ink-soft">{number}</sup>
                            {text}
                          </li>
                        )
                      })}
                    </ol>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                      {!wholeChapter && (
                        <button type="button" onClick={() => void openAround('chapter')} className="font-medium text-cedar underline decoration-brass/60 underline-offset-4">
                          Read all of {bookLabel(current.ref.book)} {current.ref.chapter} ({versesInChapter} verses)
                        </button>
                      )}
                      <button type="button" onClick={() => void openAround('closed')} aria-controls="around" aria-expanded="true" className="text-ink-soft underline underline-offset-4">
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {compact && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => draw()}
                  disabled={busy}
                  className="rounded-md bg-cedar px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-cedar-soft disabled:opacity-60"
                >
                  Draw another verse
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!compact && (
        <>
          <div className="mt-9 flex flex-col items-center gap-4">
            <button
              ref={drawButton}
              type="button"
              onClick={() => draw()}
              disabled={busy}
              className="w-full rounded-md bg-brass-light px-10 py-4 text-lg font-semibold text-cedar-deep shadow-[0_2px_0_#8a6220] transition hover:bg-[#e3c27e] active:translate-y-px active:shadow-[0_1px_0_#8a6220] disabled:opacity-70 sm:w-auto"
            >
              Draw a verse
            </button>
            <div className="flex flex-wrap items-center justify-center gap-1">
              <button type="button" className={plainButton} onClick={previous} disabled={history.length === 0}>
                Previous
              </button>
              {speech.supported && (
                <button type="button" className={plainButton} onClick={listen} aria-pressed={speech.speaking}>
                  {speech.speaking ? 'Stop' : 'Listen'}
                </button>
              )}
              <button type="button" className={plainButton} onClick={save} aria-pressed={isSaved}>
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button type="button" className={plainButton} onClick={() => void copy(quote, 'Verse copied')}>
                Copy
              </button>
              <button type="button" className={plainButton} onClick={() => void share()}>
                Share
              </button>
            </div>
            <p role="status" className="min-h-5 text-sm text-brass-light">
              {notice}
            </p>
          </div>

          {showPicker && (
            <div className="mt-4 border-t border-paper/15 pt-6">
              <p className="mb-3 text-center text-sm text-paper/70">Draw from</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SCOPES.map((scope) => (
                  <button
                    key={scope.id}
                    type="button"
                    aria-pressed={selection.kind === 'scope' && selection.id === scope.id}
                    className={chip(selection.kind === 'scope' && selection.id === scope.id)}
                    onClick={() => choose({ kind: 'scope', id: scope.id })}
                  >
                    {scope.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-paper/70">
                <label htmlFor="one-book">or one book</label>
                <select
                  id="one-book"
                  value={selectedBook ?? ''}
                  onChange={(event) => {
                    if (event.target.value === '') return
                    choose({ kind: 'book', book: Number(event.target.value) })
                  }}
                  className="rounded-md border-0 bg-cedar-soft px-2.5 py-1.5 text-paper ring-1 ring-inset ring-paper/25"
                >
                  <option value="">Choose a book</option>
                  {KJV_BOOKS.map((book, i) => (
                    <option key={book.name} value={i}>
                      {book.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-5 hidden text-center text-xs text-paper/70 sm:block">
                Press the space bar to draw again.
              </p>
            </div>
          )}
        </>
      )}

      {compact && notice && (
        <p role="status" className="mt-2 text-center text-xs">
          {notice}
        </p>
      )}
    </div>
  )
}
