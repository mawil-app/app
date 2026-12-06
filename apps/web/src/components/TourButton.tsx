"use client";

import { TOUR_EVENT } from "./Onboarding";

export default function TourButton({ className = "" }: { className?: string }) {
  return (
    <button onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))} className={className}>
      أعد رحلة «اكتشف موئل»
    </button>
  );
}
