import Link from 'next/link'
import { SECTION_PAGES } from '@/lib/sections'

/** Links to the other parts of the Bible a verse can be drawn from */
export default function SectionLinks({ exclude }: { exclude?: string }) {
  const pages = SECTION_PAGES.filter((page) => page.slug !== exclude)
  return (
    <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
      {exclude && (
        <li className="border-b border-sage-line py-3">
          <Link href="/" className="font-serif text-lg text-cedar hover:underline">
            The whole Bible
          </Link>
          <span className="block text-sm text-ink-soft">Every verse from Genesis to Revelation, or the well-known ones</span>
        </li>
      )}
      {pages.map((page) => (
        <li key={page.slug} className="border-b border-sage-line py-3">
          <Link href={`/${page.slug}`} className="font-serif text-lg text-cedar hover:underline">
            {page.h1}
          </Link>
          <span className="block text-sm text-ink-soft">{page.intro}</span>
        </li>
      ))}
    </ul>
  )
}
