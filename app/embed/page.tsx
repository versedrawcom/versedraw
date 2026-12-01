import type { Metadata } from 'next'
import VerseDraw from '@/components/VerseDraw'
import EmbedFrame from '@/components/EmbedFrame'
import { randomPassage } from '@/lib/passages'
import { scopeById } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Random Bible verse widget',
  robots: { index: false, follow: true },
}

type Props = { searchParams: Promise<{ scope?: string; theme?: string }> }

export default async function EmbedPage({ searchParams }: Props) {
  const query = await searchParams
  const scope = scopeById(query.scope)
  const dark = query.theme === 'dark'

  return (
    <>
      <style>{`html,body{background:transparent}`}</style>
      <EmbedFrame>
        <div className={`p-1.5 ${dark ? 'rounded-lg bg-cedar' : ''}`}>
          <VerseDraw initial={randomPassage(scope.books)} initialScope={scope.id} variant="embed" showPicker={false} />
          <p className={`mt-1.5 pb-1 text-center text-[11px] ${dark ? 'text-paper/70' : 'text-ink-soft'}`}>
            <a href={SITE_URL} target="_blank" rel="noopener" className="underline underline-offset-2">
              VerseDraw
            </a>
          </p>
        </div>
      </EmbedFrame>
    </>
  )
}
