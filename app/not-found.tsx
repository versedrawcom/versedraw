import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cedar px-5 py-20 text-center text-paper">
      <h1 className="font-serif text-3xl font-semibold text-paper">That page isn&apos;t here</h1>
      <p className="mt-3 text-paper/75">The link may be mistyped, or the verse reference may not exist.</p>
      <Link href="/" className="mt-6 inline-block rounded-md bg-brass-light px-5 py-2.5 font-semibold text-cedar-deep">
        Draw a verse
      </Link>
    </main>
  )
}
