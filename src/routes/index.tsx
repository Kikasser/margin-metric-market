import { createFileRoute, Link } from "@tanstack/react-router";
import { calculators } from "@/lib/calculators";
import { SiteHeader, SiteFooter, AdSlot } from "@/components/site-chrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BusinessCalc — Calculadoras empresariales gratuitas" },
      { name: "description", content: "Calcula márgenes, punto de equilibrio, EBITDA, ROI, CAC, LTV, precio de venta y rentabilidad en segundos." },
      { property: "og:title", content: "BusinessCalc — Calculadoras empresariales" },
      { property: "og:description", content: "Las cifras clave de tu negocio, calculadas en segundos y gratis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://businesscalc-e1j.pages.dev/" },
    ],
    links: [{ rel: "canonical", href: "https://businesscalc-e1j.pages.dev/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6">
        <section className="py-20 md:py-28">
          <p className="eyebrow">Portal de calculadoras para empresas</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.05] md:text-7xl">
            Calculadoras financieras para empresas, <em className="text-primary">sin hojas de cálculo.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Ocho calculadoras financieras gratuitas para decidir precios, medir rentabilidad y crecer con datos.
          </p>
        </section>
        <section className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {calculators.map((c, i) => (
            <Link key={c.slug} to="/calculadoras/$slug" params={{ slug: c.slug }} className="calc-tile group">
              <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-8 font-display text-2xl">{c.short}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>
              <span className="mt-6 text-sm font-medium text-primary group-hover:underline">Calcular →</span>
            </Link>
          ))}
        </section>
        <section className="my-16 max-w-3xl space-y-4" aria-labelledby="usage-heading">
          <h2 id="usage-heading" className="font-display text-3xl">Cómo utilizar BusinessCalc</h2>
          <p>Elige una calculadora según tu decisión: fija precios con el margen bruto, estima cuántas ventas necesitas para cubrir costes o evalúa la rentabilidad de una inversión. Las herramientas muestran las fórmulas y actualizan los resultados con tus datos.</p>
          <p>Utiliza importes comparables, normalmente sin IVA, y mantén el mismo periodo contable. Los resultados son estimaciones, no sustituyen tus cuentas ni una previsión de tesorería. Cada calculadora incluye ejemplos, interpretación y límites del cálculo.</p>
          <p className="text-sm text-muted-foreground">No necesitas crear una cuenta. Los cálculos de estas herramientas se realizan en tu navegador.</p>
        </section>
        <div className="my-16"><AdSlot /></div>
      </main>
      <SiteFooter />
    </div>
  );
}
