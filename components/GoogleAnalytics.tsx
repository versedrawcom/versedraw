'use client'

import { useEffect } from 'react'
import { GA_ID } from '@/lib/site'

type Gtag = (...args: unknown[]) => void

/**
 * Google Analytics without slowing the first view of the page.
 *
 * The page view and any draw events are queued right away (no download).
 * Google's script itself is fetched on the visitor's first tap, scroll or
 * key press, or after a few seconds, whichever comes first. Queued events
 * are sent as soon as it arrives, so nothing is lost.
 * Used by the main site only, never by the church widget.
 */
export default function GoogleAnalytics() {
  useEffect(() => {
    const w = window as unknown as { dataLayer: unknown[]; gtag?: Gtag }
    if (w.gtag) return
    // PageSpeed Insights and Lighthouse test runs are not visitors
    if (/Chrome-Lighthouse|Google Page Speed|PTST/i.test(navigator.userAgent)) return
    w.dataLayer = w.dataLayer || []
    w.gtag = function gtag() {
      // gtag.js expects the arguments object itself
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer.push(arguments)
    }
    w.gtag('js', new Date())
    w.gtag('config', GA_ID)

    let loaded = false
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    const load = () => {
      if (loaded) return
      loaded = true
      events.forEach((name) => window.removeEventListener(name, load))
      window.clearTimeout(timer)
      const script = document.createElement('script')
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
      script.async = true
      document.head.appendChild(script)
    }
    events.forEach((name) => window.addEventListener(name, load, { once: true, passive: true }))
    const timer = window.setTimeout(load, 4000)
    return () => {
      events.forEach((name) => window.removeEventListener(name, load))
      window.clearTimeout(timer)
    }
  }, [])

  return null
}
