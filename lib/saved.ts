// Saved verses for VerseDraw.
//
// The list lives in the visitor's own browser (localStorage) as share-link
// names such as "john-3-16". Nothing is sent to the server.

import { useMemo, useSyncExternalStore } from 'react'
import { VerseRef, paramToRef, refToParam, sameRef } from '@/lib/kjv'

const STORAGE_KEY = 'versedraw-saved'
const MAX_FAVORITES = 200
const EMPTY = '[]'

const listeners = new Set<() => void>()

function read(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY
  } catch {
    return EMPTY // storage blocked (private mode, strict settings)
  }
}

function write(params: string[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(params))
  } catch {
    return false
  }
  listeners.forEach((listener) => listener())
  return true
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', listener) // another tab changed the list
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function parse(raw: string): VerseRef[] {
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value
      .map((item) => (typeof item === 'string' ? paramToRef(item) : null))
      .filter((ref): ref is VerseRef => ref !== null)
  } catch {
    return []
  }
}

/** The saved verses, newest first. Empty while the page is rendered on the server. */
export function useFavorites(): VerseRef[] {
  const raw = useSyncExternalStore(subscribe, read, () => EMPTY)
  return useMemo(() => parse(raw), [raw])
}

/** Save or remove a verse. Returns false if the browser refused to store it. */
export function toggleFavorite(ref: VerseRef): boolean {
  const current = parse(read())
  const next = current.some((item) => sameRef(item, ref))
    ? current.filter((item) => !sameRef(item, ref))
    : [ref, ...current].slice(0, MAX_FAVORITES)
  return write(next.map(refToParam))
}
