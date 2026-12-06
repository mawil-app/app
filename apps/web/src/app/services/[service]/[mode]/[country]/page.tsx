import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand, countries, countryBySlug, serviceModes, services } from "@mawil/shared";
import Flag from "@/components/Flag";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { serviceIcons } from "@/lib/ui";

type Props = PageProps<"/services/[service]/[mode]/[country]">;

export function generateStaticParams() {
  return services.flatMap((s) =>
    serviceModes.flatMap((m) => countries.map((c) => ({ service: s.kind, mode: m.id, country: c.slug }))),
  );
}

async function resolve(params: Props["params"]) {
  const p = await params;
  const service = services.find((s) => s.kind === p.service);
  const mode = serviceModes.find((m) => m.id === p.mode);
  const country = countryBySlug(p.country);
  return service && mode && country ? { service, mode, country } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  return { title: r ? `${r.service.titleAr} — ${brand.nameAr}` : brand.nameAr };
}

export default async function ServicePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { service, mode, country } = r;
  const Icon = serviceIcons[service.kind];
  const other = serviceModes.find((m) => m.id !== mode.id)!;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12">
        <Link href="/#services" className="text-sm text-brand hover:underline">
          → الخدمات
        </Link>
        <div className="glass mt-6 rounded-3xl p-8 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand text-ivory">
            <Icon className="size-8" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold text-ink">{service.titleAr}</h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-ink-soft">
            <Flag slug={country.slug} className="h-4 w-6" />
            {country.nameAr} · {mode.titleAr}
          </div>
          <p className="mx-auto mt-5 max-w-md leading-8 text-ink-soft">{service.descriptionAr}</p>

          <div className="mt-8 rounded-2xl bg-ivory p-5">
            <div className="font-display text-lg font-semibold text-brand">نطلقها قريباً</div>
            <p className="mt-1 text-sm leading-7 text-ink-soft">
              نعمل الآن على تسجيل المختصين الموثّقين في {country.nameAr}. وإلى ذلك الحين، يجيبك «{brand.agentNameAr}» من
              نصوص الأنظمة مباشرة.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/ask" className="rounded-xl bg-brand px-5 py-3 font-semibold text-ivory hover:bg-brand-lo">
              {brand.agentNameAr}
            </Link>
            <Link
              href={`/services/${service.kind}/${other.id}/${country.slug}`}
              className="rounded-xl border border-ink/10 bg-bg-2 px-5 py-3 text-ink-soft hover:text-ink"
            >
              {other.titleAr}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
