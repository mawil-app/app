import { brand, services } from "@mawil/shared";

const evidence = [
  {
    title: "الأنظمة السعودية",
    body: "تصفّح الأنظمة واللوائح مادةً مادة، مع حالة كل مادة ورابط المصدر الرسمي.",
  },
  {
    title: brand.agentNameAr,
    body: "اسأل بكلامك، ويجيبك من نصوص الأنظمة مع ذكر اسم النظام ورقم المادة.",
  },
  {
    title: "عربي وإنجليزي",
    body: "النص النظامي بالعربية والإنجليزية جنباً إلى جنب حين تتوفر الترجمة الرسمية.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="text-2xl font-bold text-brand">{brand.nameArVocalized}</span>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand">
            قريباً
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <section className="py-16 text-center sm:py-24">
          <h1 className="text-5xl font-bold text-brand sm:text-6xl">{brand.nameArVocalized}</h1>
          <p className="mt-5 text-xl text-ink-soft sm:text-2xl">{brand.taglineAr}</p>
          <p className="mt-2 text-sm text-ink-soft" dir="ltr">
            {brand.nameEn} — {brand.taglineEn}
          </p>

          <form className="mx-auto mt-10 flex max-w-xl gap-2" action="#">
            <input
              type="search"
              disabled
              placeholder="مثال: ما الحد الأدنى لعدد الشركاء في الشركة ذات المسؤولية المحدودة؟"
              className="min-w-0 flex-1 rounded-xl border border-line bg-card px-4 py-3 text-base placeholder:text-ink-soft/70 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled
              className="shrink-0 whitespace-nowrap rounded-xl bg-brand px-5 py-3 font-medium text-white disabled:opacity-60"
            >
              {brand.agentNameAr}
            </button>
          </form>
        </section>

        <Section title="لِمَا يُستدَلُّ به" subtitle="الأنظمة والأدلة" columns={3}>
          {evidence.map((item) => (
            <Card key={item.title} title={item.title} body={item.body} />
          ))}
        </Section>

        <Section title="ولِمَن يُستعانُ به" subtitle="مقدمو خدمات موثّقون">
          {services.map((s) => (
            <Card key={s.kind} title={s.titleAr} body={s.descriptionAr} featured={s.featured} />
          ))}
        </Section>
      </main>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-6 text-sm text-ink-soft">
          {brand.disclaimerAr}
        </div>
      </footer>
    </div>
  );
}

function Section({
  title,
  subtitle,
  columns = 4,
  children,
}: {
  title: string;
  subtitle: string;
  columns?: 3 | 4;
  children: React.ReactNode;
}) {
  const grid = columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <section className="py-8">
      <div className="mb-5 flex items-baseline gap-3">
        <h2 className="text-2xl font-bold">{title}</h2>
        <span className="text-ink-soft">{subtitle}</span>
      </div>
      <div className={`grid gap-4 sm:grid-cols-2 ${grid}`}>{children}</div>
    </section>
  );
}

function Card({ title, body, featured }: { title: string; body: string; featured?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold text-brand">{title}</h3>
        {featured && <span className="text-accent" aria-label="خدمة بارزة">★</span>}
      </div>
      <p className="mt-2 leading-7 text-ink-soft">{body}</p>
    </div>
  );
}
