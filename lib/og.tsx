// Drawing the 1200x630 preview images shown when a link is shared.
import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const OG_SIZE = { width: 1200, height: 630 }

export async function ogFonts() {
  const dir = path.join(process.cwd(), 'assets', 'fonts')
  const [regular, italic] = await Promise.all([
    readFile(path.join(dir, 'spectral-latin-500-normal.woff')),
    readFile(path.join(dir, 'spectral-latin-400-italic.woff')),
  ])
  return [
    { name: 'Spectral', data: regular, weight: 500 as const, style: 'normal' as const },
    { name: 'Spectral Italic', data: italic, weight: 400 as const, style: 'italic' as const },
  ]
}

function verseFontSize(text: string): number {
  if (text.length > 380) return 30
  if (text.length > 260) return 36
  if (text.length > 160) return 44
  if (text.length > 90) return 52
  return 60
}

/** A paper card on the cedar background, like the card on the site */
export function VerseCard({ text, reference }: { text: string; reference: string }) {
  const shown = text.length > 520 ? `${text.slice(0, 517).trimEnd()}…` : text
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#17302a', padding: 44, fontFamily: 'Spectral', fontWeight: 500, fontStyle: 'normal' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          background: '#fbf9f4',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(168,121,42,0.45)',
            borderRadius: 6,
            padding: '36px 64px',
          }}
        >
          <div style={{ display: 'flex', fontSize: verseFontSize(shown), lineHeight: 1.3, color: '#1e2422', textAlign: 'center' }}>
            {shown}
          </div>
          <div style={{ display: 'flex', marginTop: 34, fontSize: 34, color: '#17302a' }}>{reference}</div>
          <div style={{ display: 'flex', marginTop: 6, fontSize: 22, fontFamily: 'Spectral Italic', fontWeight: 400, fontStyle: 'italic', color: '#4d5753' }}>
            King James Version, from versedraw.com
          </div>
        </div>
      </div>
    </div>
  )
}
