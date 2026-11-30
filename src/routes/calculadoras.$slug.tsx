import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { calculators, formatResult, getCalculator } from "@/lib/calculators";
import { SiteHeader, SiteFooter, AdSlot } from "@/components/site-chrome";

const guides: Record<string, [string, string, string]> = {
  "margen": [
    "El margen bruto mide qué porcentaje del precio queda después del coste directo. El markup expresa ese mismo beneficio respecto al coste, no al precio.",
    "Si vendes por 100 € y el coste es 60 €, obtienes 40 € por unidad, un margen del 40 % y un markup del 66,67 %.",
    "Usa precios y costes sin IVA recuperable. Incluye los costes directos pertinentes, como transporte o comisiones si corresponden. Un margen bruto positivo no garantiza beneficio neto."
  ],
  "punto-de-equilibrio": [
    "El punto de equilibrio estima las unidades necesarias para cubrir los costes fijos con el margen de contribución unitario.",
    "Con 10.000 € de costes fijos mensuales, precio de 50 € y coste variable de 30 €, necesitas vender 500 unidades y facturar 25.000 €.",
    "El precio debe superar el coste variable. Mantén el mismo periodo para los costes y las ventas. Si hay varios productos, considera su mezcla de ventas; este modelo supone un único margen unitario."
  ],
  "ebitda": [
    "El EBITDA aproxima el resultado operativo antes de intereses, impuestos, depreciaciones y amortizaciones. El margen EBITDA divide ese resultado entre los ingresos.",
    "Con ingresos de 500.000 €, costes de ventas de 200.000 € y otros gastos operativos de 150.000 €, el EBITDA es 150.000 € y el margen es 30 %.",
    "Excluye depreciaciones y amortizaciones también del coste de ventas, cuando estén incluidas. Evita contabilizar un coste dos veces. El EBITDA no equivale al flujo de caja ni tiene una definición contable universal."
  ],
  "roi": [
    "El ROI compara el resultado económico incremental de una inversión con el importe invertido.",
    "Si inviertes 5.000 € y recuperas 8.000 € netos de otros costes atribuibles, el beneficio es 3.000 € y el ROI es 60 %.",
    "Incluye los costes atribuibles y utiliza un horizonte comparable. Si introduces ventas brutas sin deducir costes adicionales, el resultado puede sobreestimar la rentabilidad. El ROI simple no considera el valor temporal del dinero."
  ],
  "cac": [
    "El coste de adquisición de clientes distribuye los gastos comerciales y de marketing entre los nuevos clientes captados.",
    "Con 8.000 € de marketing, 4.000 € de ventas y 60 clientes nuevos, el CAC es 200 € por cliente.",
    "Usa periodos coherentes y ten en cuenta el retraso entre gasto y conversión. Incluye los costes de personal pertinentes y excluye clientes existentes del denominador."
  ],
  "ltv": [
    "El LTV aproxima el margen bruto esperado durante la relación con un cliente recurrente, usando una tasa de abandono mensual constante.",
    "Con 50 € de ingreso mensual, margen bruto del 70 % y churn del 5 %, el LTV estimado es 700 €. Con un CAC de 200 €, el ratio es 3,5 y la vida media estimada es 20 meses.",
    "Este modelo supone ingresos, margen y churn constantes; no descuenta flujos futuros. No es adecuado para churn cero ni para negocios sin recurrencia estable. Un CAC cero no permite interpretar el ratio."
  ],
  "precio-de-venta": [
    "Calcula el precio sin impuestos necesario para obtener un margen bruto objetivo sobre el precio de venta.",
    "Con un coste de 40 € y margen objetivo del 35 %, el precio sin IVA es aproximadamente 61,54 €. Con un IVA del 21 %, el precio final es 74,46 €.",
    "El margen objetivo debe ser inferior al 100 %. Introduce el impuesto aplicable y verifica sus reglas en tu jurisdicción. Redondear el precio puede modificar ligeramente el margen alcanzado."
  ],
  "rentabilidad": [
    "El ROE relaciona el beneficio neto con los fondos propios. Esta calculadora utiliza el beneficio neto sobre activos para el ROA; otras metodologías emplean el resultado operativo.",
    "Con 60.000 € de beneficio neto, 300.000 € de fondos propios y 750.000 € de activos, el ROE es 20 % y el ROA es 8 %.",
    "Usa balances medios del periodo cuando sea posible. Los fondos propios nulos o negativos dificultan la interpretación del ROE. Compara empresas con criterios contables y periodos equivalentes."
  ]
};

export const Route = createFileRoute("/calculadoras/$slug")({
  loader: ({ params }) => {
    const c = getCalculator(params.slug);
    if (!c) throw notFound();
    return { slug: c.slug };
  },
  head: ({ params }) => {
    const c = getCalculator(params.slug);
    const title = c ? `Calculadora de ${c.name} — BusinessCalc` : "Calculadora no encontrada — BusinessCalc";
    const desc = c?.description ?? "Esta calculadora no existe.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: c ? [{ rel: "canonical", href: `https://businesscalc-e1j.pages.dev/calculadoras/${c.slug}` }] : [],
    };
  },
  component: CalcPage,
});

function CalcPage() {
  const { slug } = Route.useLoaderData();
  return <Calc key={slug} slug={slug} />;
}

function Calc({ slug }: { slug: string }) {
  const c = getCalculator(slug)!;
  const [values, setValues] = useState<Record<string, number>>(
    Object.fromEntries(c.fields.map((f) => [f.key, f.default])),
  );
  const invalid = Object.values(values).some((v) => !Number.isFinite(v)) || (slug === "margen" && (values.precio <= 0 || values.coste < 0)) || (slug === "punto-de-equilibrio" && (values.fijos < 0 || values.variable < 0 || values.precio <= values.variable)) || (slug === "ebitda" && values.ingresos < 0) || (slug === "roi" && values.inversion <= 0) || (slug === "cac" && (values.clientes <= 0 || values.marketing < 0 || values.ventas < 0)) || (slug === "ltv" && (values.churn <= 0 || values.churn > 100 || values.margen < 0 || values.margen > 100 || values.cac < 0 || values.ticket < 0)) || (slug === "precio-de-venta" && (values.margen >= 100 || values.coste < 0 || values.iva < 0)) || (slug === "rentabilidad" && (values.fondos <= 0 || values.activos <= 0));
  const results = invalid ? [] : c.compute(values).filter((r) => !(slug === "ltv" && values.cac === 0 && r.format === "x") && !(slug === "margen" && values.coste === 0 && r.label === "Markup") && !(slug === "ebitda" && values.ingresos === 0 && r.format === "pct"));
  const guide = guides[slug];
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-14">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Todas las calculadoras</Link>
        <h1 className="mt-6 font-display text-4xl md:text-6xl">{c.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{c.description}</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <form className="space-y-5 rounded-lg border bg-card p-6" onSubmit={(e) => e.preventDefault()}>
            {c.fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm font-medium">{f.label}</span>
                <div className="mt-1.5 flex items-center rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={Number.isNaN(values[f.key]) ? "" : values[f.key]}
                    onChange={(e) => setValues({ ...values, [f.key]: parseFloat(e.target.value) })}
                    className="w-full bg-transparent px-3 py-2.5 font-mono outline-none"
                  />
                  {f.suffix && <span className="px-3 font-mono text-sm text-muted-foreground">{f.suffix}</span>}
                </div>
              </label>
            ))}
            <p className="border-t pt-4 font-mono text-xs text-muted-foreground">{c.formula}</p>
          </form>
          <div className="result-panel">
            <span className="eyebrow opacity-70">Resultado</span>
            {invalid && <p role="status" className="mt-6">Revisa los importes y denominadores: con estos datos no se puede calcular un resultado interpretable.</p>}
            {!invalid && ((slug === "margen" && values.coste === 0) || (slug === "ebitda" && values.ingresos === 0) || (slug === "ltv" && values.cac === 0)) && <p className="mt-4 text-sm">Se omite el indicador cuyo denominador es cero.</p>}
            <dl className="mt-6 space-y-6">
              {results.map((r) => (
                <div key={r.label}>
                  <dt className="text-sm opacity-80">{r.label}</dt>
                  <dd className="font-mono text-4xl">{formatResult(r)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {guide && <section className="mt-14 max-w-3xl space-y-4" aria-labelledby="guide-heading">
          <h2 id="guide-heading" className="font-display text-3xl">Cómo interpretar el cálculo de {c.name}</h2>
          <p>{guide[0]}</p>
          <h3 className="font-display text-2xl">Ejemplo práctico</h3>
          <p>{guide[1]}</p>
          <h3 className="font-display text-2xl">Supuestos y límites</h3>
          <p>{guide[2]}</p>
        </section>}
        <div className="mt-14"><AdSlot /></div>
        <nav className="mt-14">
          <p className="eyebrow">Otras calculadoras</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {calculators.filter((o) => o.slug !== slug).map((o) => (
              <Link key={o.slug} to="/calculadoras/$slug" params={{ slug: o.slug }} className="rounded-full border px-4 py-1.5 text-sm hover:bg-accent">
                {o.short}
              </Link>
            ))}
          </div>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
