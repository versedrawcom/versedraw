import Script from 'next/script'
import { GA_ID } from '@/lib/site'

/**
 * Google Analytics, loaded only after the page has finished loading and the
 * browser is idle, so it never competes with the verse for bandwidth or CPU.
 * Used by the main site only, never by the church widget.
 */
export default function GoogleAnalytics() {
  return (
    <>
      <Script id="ga-setup" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
    </>
  )
}
