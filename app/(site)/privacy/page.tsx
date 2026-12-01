import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How VerseDraw handles your information.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <main className="reading mx-auto max-w-2xl px-5 pb-20 pt-12 leading-relaxed text-ink">
      <h1 className="font-serif text-3xl font-semibold text-cedar">Privacy</h1>
      <p className="mt-2 text-sm text-ink-soft">Last updated December 1, 2026</p>
      <div className="mt-5">
        <p>
          VerseDraw does not ask for your name, email address or any account. Verses you save are stored only in your
          own browser, and you can remove them at any time.
        </p>
        <p>
          We use two tools to understand how the site is used. Vercel Web Analytics counts visits without cookies.
          Google Analytics uses cookies to measure things like which pages are viewed, how people arrive, the country a
          visit comes from, the type of device and how often the draw button is pressed. It does not receive your name or
          email address. You can learn how Google uses this data at{' '}
          <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>{' '}
          and block it with a browser extension or your browser&apos;s privacy settings.
        </p>
        <p>
          The verse widget that churches place on their sites loads only the verse text and the widget page from
          VerseDraw. It sets no cookies.
        </p>
        <p>If we add advertising in the future, this page will be updated before it starts to explain what changes.</p>
      </div>
    </main>
  )
}
