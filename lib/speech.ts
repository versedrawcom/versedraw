'use client'

// Reading a verse aloud with the voice built into the visitor's phone or
// computer (the Web Speech API). Nothing is downloaded and nothing runs until
// the Listen button is pressed.

import { useCallback, useEffect, useRef, useState } from 'react'
import { PSALMS, VerseRef, bookLabel, lastVerse } from '@/lib/kjv'

/** "John chapter 3, verse 16" / "Romans chapter 8, verses 38 to 39" */
export function spokenReference(ref: VerseRef): string {
  const last = lastVerse(ref)
  const verses = last > ref.verse ? `verses ${ref.verse} to ${last}` : `verse ${ref.verse}`
  // "Psalm 23, verse 1" reads better than "Psalm chapter 23"
  const chapter = ref.book === PSALMS ? `${ref.chapter}` : `chapter ${ref.chapter}`
  return `${bookLabel(ref.book)} ${chapter}, ${verses}.`
}

/**
 * The KJV prints the divine name in capitals (LORD, GOD, JEHOVAH). Some voices
 * spell capitals out letter by letter, so speak them as ordinary words.
 */
export function speakableText(text: string): string {
  return text
    .replace(/\bLORD'S\b/g, "Lord's")
    .replace(/\bLORD\b/g, 'Lord')
    .replace(/\bGOD\b/g, 'God')
    .replace(/\bJEHOVAH\b/g, 'Jehovah')
    .replace(/\bJAH\b/g, 'Jah')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Some browsers stop reading long text after about 15 seconds, so speak it in
 * pieces of at most ~180 characters, split at punctuation where possible.
 */
export function speechChunks(text: string, limit = 180): string[] {
  const parts = text.match(/[^.;:!?]+[.;:!?]*\s*/g) ?? [text]
  const chunks: string[] = []
  let current = ''
  for (const part of parts) {
    if ((current + part).length > limit && current) {
      chunks.push(current.trim())
      current = ''
    }
    if (part.length > limit) {
      // A very long clause: split at commas, then by words
      for (const piece of part.split(/(?<=,)\s+/)) {
        if ((current + ' ' + piece).length > limit && current) {
          chunks.push(current.trim())
          current = ''
        }
        current += (current ? ' ' : '') + piece
      }
    } else {
      current += part
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  const better = /natural|neural|premium|enhanced|google|samantha|daniel|aria|jenny|guy/i
  return (
    english.find((v) => v.lang === 'en-US' && better.test(v.name)) ??
    english.find((v) => better.test(v.name)) ??
    english.find((v) => v.lang === 'en-US') ??
    english[0]
  )
}

/**
 * Read text aloud. `speaking` is true while it reads. `supported` starts true so
 * the button is in the first paint (no layout shift) and turns false only in a
 * browser with no built-in voice.
 */
export function useSpeech() {
  const [supported, setSupported] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const voice = useRef<SpeechSynthesisVoice | undefined>(undefined)
  const run = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setSupported(false)
      return
    }
    const synth = window.speechSynthesis
    const choose = () => {
      voice.current = pickVoice(synth.getVoices())
    }
    choose()
    // Chrome lists its voices a moment after the page loads
    synth.addEventListener('voiceschanged', choose)
    return () => {
      synth.removeEventListener('voiceschanged', choose)
      synth.cancel()
    }
  }, [])

  const stop = useCallback(() => {
    if (!window.speechSynthesis) return
    run.current++
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return
    const synth = window.speechSynthesis
    synth.cancel()
    const id = ++run.current
    const chunks = speechChunks(text)
    setSpeaking(true)
    chunks.forEach((chunk, i) => {
      const utterance = new SpeechSynthesisUtterance(chunk)
      if (voice.current) utterance.voice = voice.current
      utterance.lang = voice.current?.lang ?? 'en-US'
      utterance.rate = 0.92
      if (i === chunks.length - 1) {
        utterance.onend = () => {
          if (id === run.current) setSpeaking(false)
        }
      }
      utterance.onerror = () => {
        if (id === run.current) setSpeaking(false)
      }
      synth.speak(utterance)
    })
  }, [])

  return { supported, speaking, speak, stop }
}
