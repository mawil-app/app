import { brand } from "@mawil/shared";
import HomeExplorer from "@/components/HomeExplorer";
import Logo from "@/components/Logo";
import Onboarding from "@/components/Onboarding";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="relative flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(183,173,208,0.28),transparent_65%)]"
        />
        <section className="relative px-5 pt-14 pb-20 sm:pt-20">
          <div className="fade-up mx-auto mb-10 flex max-w-2xl flex-col items-center text-center">
            <Logo className="h-24 w-28 sm:h-28 sm:w-32" />
            <h1 className="mt-5 font-display text-6xl font-bold text-brand-gradient sm:text-7xl">
              {brand.nameArVocalized}
            </h1>
            <p className="mt-4 font-display text-xl text-ink-soft sm:text-2xl">{brand.taglineAr}</p>
          </div>
          <HomeExplorer />
        </section>
      </main>
      <SiteFooter />
      <Onboarding />
    </>
  );
}
