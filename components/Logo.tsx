/** The VerseDraw mark: a card drawn from a small deck */
export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="15" y="11" width="30" height="42" rx="3" fill="#d9b56c" transform="rotate(-9 30 32)" />
      <rect x="19" y="11" width="30" height="42" rx="3" fill="#fbf9f4" />
      <rect x="22.5" y="14.5" width="23" height="35" rx="1.5" fill="none" stroke="#a8792a" strokeWidth="1.5" />
      <path d="M34 21v22M27.5 28h13" stroke="#17302a" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  )
}
