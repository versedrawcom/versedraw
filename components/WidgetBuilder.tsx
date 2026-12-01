'use client'

import { useEffect, useRef, useState } from 'react'
import { SCOPES, ScopeId, scopeById, sectionForScope } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'

function creditLink(scope: ScopeId) {
  const section = sectionForScope(scope)
  return {
    url: section ? `${SITE_URL}/${section.slug}` : `${SITE_URL}/`,
    text: section ? section.title.split(':')[0] : 'Random Bible verse generator',
  }
}

function snippet(scope: ScopeId, theme: 'light' | 'dark'): string {
  const { url: linkUrl, text: linkText } = creditLink(scope)
  const src = `${SITE_URL}/embed?scope=${scope}${theme === 'dark' ? '&theme=dark' : ''}`
  return [
    `<iframe id="versedraw" src="${src}" title="Random Bible verse" loading="lazy" style="width:100%;max-width:560px;height:340px;border:0;display:block;margin:0 auto"></iframe>`,
    `<p style="text-align:center;font-size:13px;margin:6px 0 0"><a href="${linkUrl}">${linkText}</a> from VerseDraw</p>`,
    `<script>window.addEventListener("message",function(e){if(e.origin==="${SITE_URL}"&&e.data&&e.data.versedrawHeight){document.getElementById("versedraw").style.height=e.data.versedrawHeight+"px"}});</script>`,
  ].join('\n')
}

export default function WidgetBuilder() {
  const [scope, setScope] = useState<ScopeId>('well-known')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [copied, setCopied] = useState('')
  const [height, setHeight] = useState(340)
  const frame = useRef<HTMLIFrameElement>(null)

  // Open with the part of the Bible a section page linked from
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('scope')
    if (wanted) setScope(scopeById(wanted).id)
  }, [])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data?.versedrawHeight) {
        setHeight(Number(event.data.versedrawHeight))
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const code = snippet(scope, theme)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('Code copied. Paste it into your site.')
    } catch {
      setCopied('This browser blocked copying. Select the code and copy it by hand.')
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <fieldset>
          <legend className="font-semibold text-ink">Draw from</legend>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as ScopeId)}
            className="mt-2 w-full rounded-md border border-sage-line bg-white px-3 py-2"
            aria-label="Part of the Bible to draw from"
          >
            {SCOPES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="font-semibold text-ink">Background</legend>
          <div className="mt-2 flex gap-5">
            {(['light', 'dark'] as const).map((t) => (
              <label key={t} className="flex items-center gap-2">
                <input type="radio" name="theme" value={t} checked={theme === t} onChange={() => setTheme(t)} className="accent-cedar" />
                {t === 'light' ? 'Light, for light pages' : 'Dark green'}
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor="widget-code" className="mt-6 block font-semibold text-ink">
          Your code
        </label>
        <textarea
          id="widget-code"
          readOnly
          value={code}
          rows={9}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 w-full rounded-md border border-sage-line bg-white p-3 font-mono text-xs leading-relaxed text-ink"
        />
        <div className="mt-3 flex items-center gap-4">
          <button type="button" onClick={() => void copy()} className="rounded-md bg-cedar px-5 py-2.5 font-semibold text-paper hover:bg-cedar-soft">
            Copy code
          </button>
          <p role="status" className="text-sm text-ink-soft">
            {copied}
          </p>
        </div>
      </div>

      <div>
        <p className="font-semibold text-ink">Preview</p>
        <div className="mt-2 rounded-md border border-dashed border-sage-line bg-white p-4">
          <iframe
            ref={frame}
            key={`${scope}-${theme}`}
            src={`/embed?scope=${scope}${theme === 'dark' ? '&theme=dark' : ''}`}
            title="Widget preview"
            style={{ height }}
            className="mx-auto block w-full max-w-[560px] border-0"
          />
          <p className="mt-1.5 text-center text-[13px] text-ink-soft">
            <span className="text-cedar underline">{creditLink(scope).text}</span> from VerseDraw
          </p>
        </div>
      </div>
    </div>
  )
}
