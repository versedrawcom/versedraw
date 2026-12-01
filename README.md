# VerseDraw

Random Bible verses from the King James Version, with the passage around each one. Live at https://versedraw.com.

Next.js 16 (App Router), Tailwind CSS 4, deployed on Vercel.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

## Where things are

- `components/VerseDraw.tsx`: the verse card and controls (home, section pages, share pages and the widget).
- `lib/sections.ts`: the parts of the Bible you can draw from and the text of their pages. Counts are worked out from the data.
- `lib/kjv.ts`: references, random picks and share-link names. `lib/passages.ts`: well-known verses with text, used for the first verse in each page's HTML and for today's verse.
- `app/(site)/v/[ref]`: share pages (`/v/john-3-16`) with a preview image. Marked noindex on purpose.
- `app/embed`: the church widget. The only page other sites may frame. No analytics.
- `public/kjv/01.json` to `66.json`: the text, one file per book. `data/kjv-index.json`: verse counts per chapter.
- `scripts/build-kjv-data.py`: rebuilds the data from https://github.com/aruljohn/Bible-kjv (public domain).
