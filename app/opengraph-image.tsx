import { ImageResponse } from 'next/og'
import { OG_SIZE, VerseCard, ogFonts } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'VerseDraw: draw a random Bible verse'

export default async function Image() {
  return new ImageResponse(
    <VerseCard text="Thy word is a lamp unto my feet, and a light unto my path." reference="Psalm 119:105" />,
    { ...OG_SIZE, fonts: await ogFonts() }
  )
}
