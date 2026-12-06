/** شعار موئل: حرف الميم من شريطين متداخلين (بوابة ولافندر) */
export default function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="350 315 580 475" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mw-lav" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C3BAD8" />
          <stop offset="1" stopColor="#A397BF" />
        </linearGradient>
        <linearGradient id="mw-rib" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#B2A8CB" />
          <stop offset=".55" stopColor="#A59AC1" />
          <stop offset="1" stopColor="#B8AED0" />
        </linearGradient>
        <linearGradient id="mw-navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3E5088" />
          <stop offset="1" stopColor="#2A3A6C" />
        </linearGradient>
        <linearGradient id="mw-fold" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3F3763" stopOpacity=".95" />
          <stop offset="1" stopColor="#8C84A6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mw-nfold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E2648" stopOpacity="0" />
          <stop offset=".35" stopColor="#1E2648" stopOpacity=".55" />
          <stop offset="1" stopColor="#1E2648" stopOpacity=".35" />
        </linearGradient>
        <mask id="mw-hole">
          <rect x="300" y="300" width="700" height="500" fill="#fff" />
          <path d="M597 546 L715 440 L737 440 C774 440 800 468 800 505 L800 547 Z" fill="#000" />
        </mask>
      </defs>
      <path
        mask="url(#mw-hole)"
        d="M458 520 C458 458 495 413 560 413 L800 413 L800 600 C800 638 772 665 735 665 L540 665 C490 665 458 630 458 590 Z"
        fill="url(#mw-lav)"
      />
      <path
        d="M595 545 L595 485 C595 395 665 325 755 325 C845 325 915 395 915 485 L915 600 L800 715 L800 505 C800 468 774 440 737 440 L715 440 Z"
        fill="url(#mw-navy)"
      />
      <path
        d="M737 440 C820 448 885 492 915 560 L915 600 L800 715 L800 505 C800 468 774 440 737 440 Z"
        fill="url(#mw-nfold)"
      />
      <path
        d="M365 778 C420 700 540 625 692 556 L798 548 C798 548 700 549 610 550 C480 556 398 622 365 722 Z"
        fill="url(#mw-rib)"
      />
      <path d="M592 551 L694 555 C640 582 575 610 520 640 C545 600 565 572 592 551 Z" fill="url(#mw-fold)" />
    </svg>
  );
}
