"use client";

import dynamic from "next/dynamic";

const Hero3D = dynamic(() => import("./Hero3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <div className="size-40 animate-pulse rounded-full bg-gold/10 blur-2xl" />
    </div>
  ),
});

export default function HeroCanvas() {
  return <Hero3D />;
}
