// Notify IndexNow (Bing, Yandex and others) about VerseDraw pages that changed.
//
//   node scripts/indexnow.mjs --changed <baseSha> <headSha>   pages affected by changes between two commits
//   node scripts/indexnow.mjs --all                           every URL in the live sitemap
//   add --dry-run to print the URLs without submitting
//
// Run automatically by .github/workflows/indexnow.yml after each successful
// production deploy. Only URLs in the live sitemap are submitted, so share
// pages (/v/...), the widget and anything noindexed are never sent.
// The key is public by design: IndexNow checks it at /<key>.txt.

import { execFileSync } from 'node:child_process'

const HOST = 'versedraw.com'
const SITE = process.env.INDEXNOW_SITE || `https://${HOST}`
const KEY = 'b993143d6091fd47ce57b924de3a5417'
const ENDPOINT = 'https://api.indexnow.org/indexnow'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')

const SECTIONS = ['/psalms', '/proverbs', '/gospels', '/old-testament', '/new-testament']

// Which pages a changed file can affect. 'ALL' means every page in the sitemap.
function pathsForFile(file) {
  if (file === 'app/(site)/page.tsx') return ['/']
  if (file === 'app/(site)/[section]/page.tsx' || file === 'lib/sections.ts') return SECTIONS
  const page = file.match(/^app\/\(site\)\/([^/[]+)\/page\.tsx$/)
  if (page) return [`/${page[1]}`]
  // Shared pieces: the verse card, layout, styles, Bible data
  if (/^(components\/|app\/\(site\)\/layout\.tsx|app\/layout\.tsx|app\/globals\.css|lib\/|data\/|public\/kjv\/)/.test(file)) {
    return ['ALL']
  }
  return []
}

async function sitemapPaths() {
  const res = await fetch(`${SITE}/sitemap.xml`)
  if (!res.ok) throw new Error(`sitemap returned ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
}

async function main() {
  const inSitemap = await sitemapPaths()
  let paths

  if (args.includes('--all')) {
    paths = inSitemap
  } else if (args.includes('--changed')) {
    const i = args.indexOf('--changed')
    const [base, head] = [args[i + 1], args[i + 2]]
    if (!base || !head) throw new Error('usage: --changed <baseSha> <headSha>')
    const files = execFileSync('git', ['diff', '--name-only', base, head], { encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
    const wanted = new Set(files.flatMap(pathsForFile))
    paths = wanted.has('ALL') ? inSitemap : inSitemap.filter((p) => wanted.has(p))
    console.log(`${files.length} changed files -> ${paths.length} page URL(s) to submit`)
  } else {
    throw new Error('use --changed <base> <head> or --all')
  }

  const urlList = paths.map((p) => `https://${HOST}${p}`)
  if (urlList.length === 0) {
    console.log('Nothing to submit.')
    return
  }
  console.log(`Submitting ${urlList.length} URL(s):\n  ${urlList.join('\n  ')}`)
  if (dryRun) return

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  })
  console.log(`IndexNow responded ${res.status} ${res.statusText}`)
  // 200 = accepted, 202 = accepted, key check pending (normal the first time)
  if (res.status !== 200 && res.status !== 202) {
    console.log(await res.text())
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
