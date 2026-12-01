import { ImageResponse } from 'next/og'
import { formatRef, paramToRef } from '@/lib/kjv'
import { loadVerse } from '@/lib/kjv-server'
import { OG_SIZE, VerseCard, ogFonts } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'A Bible verse from VerseDraw'

export default async function Image({ params }: { params: Promise<{ ref: string }> }) {
  const ref = paramToRef((await params).ref) ?? { book: 18, chapter: 119, verse: 105 }
  const { text } = await loadVerse(ref)
  return new ImageResponse(<VerseCard text={text} reference={formatRef(ref)} />, {
    ...OG_SIZE,
    fonts: await ogFonts(),
  })
}
