import { brand } from "@mawil/shared";
import HomeExplorer from "@/components/HomeExplorer";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="relative flex-1">
        <section className="relative px-5 pt-10 pb-16 sm:pt-14">
          <div className="fade-up mx-auto mb-8 flex max-w-2xl flex-col items-center text-center">
            <Logo className="h-12 w-14" />
            <h1 className="mt-3 font-brand text-4xl font-semibold text-ink">{brand.nameArVocalized}</h1>
            <p className="mt-2 text-base text-ink-soft">{brand.taglineArLight}</p>
          </div>
          <HomeExplorer />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
