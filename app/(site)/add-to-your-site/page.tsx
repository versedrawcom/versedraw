import type { Metadata } from 'next'
import WidgetBuilder from '@/components/WidgetBuilder'

export const metadata: Metadata = {
  title: { absolute: 'Free Bible Verse Widget for Church Websites | VerseDraw' },
  description:
    'Add a free random Bible verse widget to your church, ministry or blog website. King James Version, works on WordPress, Squarespace and Wix. Copy and paste, no account.',
  alternates: { canonical: '/add-to-your-site' },
}

const steps = [
  {
    title: 'Choose your settings',
    text: 'Pick where verses come from and a background that suits your page. The preview updates as you go.',
  },
  {
    title: 'Copy the code',
    text: 'Press Copy code. It is three short lines: the verse card, a small credit link and a line that sizes the card to fit each verse.',
  },
  {
    title: 'Paste it into your site',
    text: 'WordPress: add a Custom HTML block. Squarespace: add a Code block. Wix: add an Embed HTML element. Most other builders have a block called HTML, Code or Embed.',
  },
]

export default function AddToYourSitePage() {
  return (
    <main>
      <section className="bg-cedar px-5 pb-10 pt-8 text-paper sm:pt-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-[2.6rem]">A free verse widget for your website</h1>
          <p className="mt-3 max-w-xl text-paper/80">
            Give visitors to your church, ministry or blog site a verse from the King James Bible, with a button to draw
            another. No account, no fee and no ads inside the widget.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-12">
        <WidgetBuilder />

        <section aria-labelledby="steps-heading" className="mt-16 max-w-2xl">
          <h2 id="steps-heading" className="font-serif text-2xl font-semibold text-cedar">
            Adding it in three steps
          </h2>
          <ol className="mt-5 space-y-5">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cedar font-serif font-semibold text-paper">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink">{step.title}</p>
                  <p className="mt-0.5 leading-relaxed text-ink/85">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="notes-heading" className="reading mt-14 max-w-2xl leading-relaxed">
          <h2 id="notes-heading" className="font-serif text-2xl font-semibold text-cedar">
            Good to know
          </h2>
          <div className="mt-3">
            <p>
              The widget has no ads, no cookies and no tracking. It loads the verse text from VerseDraw and nothing else.
            </p>
            <p>
              Some site builders, such as free WordPress.com plans, remove scripts from pasted code. The widget still
              works there. Long passages will scroll inside the card instead of growing to fit.
            </p>
            <p>
              The credit link under the card is how other churches find the widget. We are grateful when you leave it in.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
