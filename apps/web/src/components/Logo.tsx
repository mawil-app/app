/** شعار موئل: نجمة ثمانية بخط ذهبي */
export default function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mawil-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e0aa" />
          <stop offset="0.5" stopColor="#d4a556" />
          <stop offset="1" stopColor="#9c7230" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#mawil-gold)" strokeWidth="2.2" strokeLinejoin="round">
        <rect x="11" y="11" width="26" height="26" rx="2" />
        <rect x="11" y="11" width="26" height="26" rx="2" transform="rotate(45 24 24)" />
        <circle cx="24" cy="24" r="6" />
      </g>
    </svg>
  );
}
