'use client'

import { useEffect, useRef } from 'react'

/** Tells the page around the widget how tall it is, so the frame can fit it */
export default function EmbedFrame({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || window.parent === window) return
    const send = () => window.parent.postMessage({ versedrawHeight: Math.ceil(el.getBoundingClientRect().height) }, '*')
    send()
    const observer = new ResizeObserver(send)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={box}>{children}</div>
}
