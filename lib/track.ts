// Sends an event to Google Analytics if it has loaded; does nothing otherwise
// (the widget, blocked trackers, or before Analytics finishes loading).

type Gtag = (command: 'event', name: string, params?: Record<string, string | number>) => void

export function track(name: string, params?: Record<string, string | number>) {
  if (typeof window === 'undefined') return
  const gtag = (window as unknown as { gtag?: Gtag }).gtag
  if (typeof gtag === 'function') gtag('event', name, params)
}
