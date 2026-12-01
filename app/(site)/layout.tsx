import Link from 'next/link'
import { Analytics } from '@vercel/analytics/next'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import { LogoMark } from '@/components/Logo'
import { SECTION_PAGES } from '@/lib/sections'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:rounded focus:bg-paper focus:px-3 focus:py-2">
        Skip to the verse
      </a>
      <header className="bg-cedar text-paper">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-serif text-xl font-semibold tracking-tight">
            <LogoMark />
            VerseDraw
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 text-sm">
            <Link href="/psalms" className="hidden rounded-md px-3 py-2 text-paper/80 hover:text-paper sm:block">
              Psalms
            </Link>
            <Link href="/proverbs" className="hidden rounded-md px-3 py-2 text-paper/80 hover:text-paper sm:block">
              Proverbs
            </Link>
            <Link href="/gospels" className="hidden rounded-md px-3 py-2 text-paper/80 hover:text-paper md:block">
              Gospels
            </Link>
            <Link href="/add-to-your-site" className="rounded-md px-3 py-2 text-paper/80 ring-1 ring-inset ring-paper/25 hover:text-paper hover:ring-paper/60">
              Add to your site
            </Link>
          </nav>
        </div>
      </header>

      <div id="main">{children}</div>

      <footer className="bg-cedar-deep text-paper/75">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-12 text-sm sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 font-serif text-lg font-semibold text-paper">
              <LogoMark className="h-6 w-6" />
              VerseDraw
            </p>
            <p className="mt-3 max-w-xs leading-relaxed">
              Random verses from the King James Bible, with the passage around each one a tap away.
            </p>
          </div>
          <nav aria-label="Draw from">
            <p className="font-semibold text-paper">Draw from</p>
            <ul className="mt-3 space-y-2">
              <li><Link href="/" className="hover:text-paper">The whole Bible</Link></li>
              {SECTION_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link href={`/${page.slug}`} className="hover:text-paper">
                    {page.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="About">
            <p className="font-semibold text-paper">VerseDraw</p>
            <ul className="mt-3 space-y-2">
              <li><Link href="/add-to-your-site" className="hover:text-paper">Verse widget for your website</Link></li>
              <li><Link href="/about" className="hover:text-paper">About</Link></li>
              <li><Link href="/privacy" className="hover:text-paper">Privacy</Link></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-paper/10">
          <p className="mx-auto max-w-5xl px-5 py-5 text-xs text-paper/55">
            Scripture from the King James Version, public domain in the United States.
          </p>
        </div>
      </footer>
      <Analytics />
      <GoogleAnalytics />
    </>
  )
}
