import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WorkspaceView from "./WorkspaceView";

export const metadata: Metadata = { title: `مساحتي — ${brand.nameAr}` };

export default function WorkspacePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">
        <h1 className="font-display text-3xl font-bold text-ink">مساحتي</h1>
        <p className="mt-2 text-ink-soft">أبحاثك ونصوصك ومستنداتك وملاحظاتك في مكان واحد.</p>
        <WorkspaceView />
      </main>
      <SiteFooter />
    </>
  );
}
