import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { arbitrationModes, brand, countries, countryBySlug, serviceModes, services } from "@mawil/shared";
import Flag from "@/components/Flag";
import Shell from "@/components/Shell";
import { IconArbitration, IconFormation, IconLawyer, IconTile, IconTranslation } from "@/components/icons/MawilIcons";
import ProviderDirectory from "@/components/services/ProviderDirectory";
import RequestForm from "@/components/services/RequestForm";

const serviceIcons = { translator: IconTranslation, arbitrator: IconArbitration, formation: IconFormation, lawyer: IconLawyer };

type Props = PageProps<"/services/[service]/[mode]/[country]">;

export function generateStaticParams() {
  return services.flatMap((s) => serviceModes.flatMap((m) => countries.map((c) => ({ service: s.kind, mode: m.id, country: c.slug }))));
}

async function resolve(params: Props["params"]) {
  const p = await params;
  const service = services.find((s) => s.kind === p.service);
  const list = p.service === "arbitrator" ? arbitrationModes : serviceModes;
  const mode = list.find((m) => m.id === p.mode && m.id !== "clause");
  const country = countryBySlug(p.country);
  return service && mode && country ? { service, mode, country, list } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  return { title: r ? `${r.mode.titleAr} — ${r.service.titleAr} — ${brand.nameAr}` : brand.nameAr };
}

export default async function ServicePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { service, mode, country, list } = r;
  const Icon = serviceIcons[service.kind];

  return (
    <Shell width="max-w-5xl">
      <Link href="/#services" className="text-sm text-brand hover:underline">
        → الخدمات
      </Link>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <IconTile icon={Icon} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <Flag slug={country.slug} className="h-3.5 w-5" />
            {country.nameAr} · {service.titleAr}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">{mode.titleAr}</h1>
        </div>
        <div className="flex rounded-xl bg-ivory p-1 ring-1 ring-ink/5">
          {list
            .filter((m) => m.id !== "clause")
            .map((m) => (
              <Link
                key={m.id}
                href={`/services/${service.kind}/${m.id}/${country.slug}`}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${m.id === mode.id ? "bg-bg-2 text-brand shadow-sm" : "text-ink-dim hover:text-ink"}`}
              >
                {m.titleAr}
              </Link>
            ))}
        </div>
      </div>

      <div className="mt-8">
        <Suspense fallback={<div className="shimmer h-40 rounded-3xl bg-ivory" />}>
          {mode.id === "find" ? (
            <ProviderDirectory kind={service.kind} country={country.slug} />
          ) : (
            <RequestForm kind={service.kind} country={country.slug} />
          )}
        </Suspense>
      </div>
    </Shell>
  );
}
