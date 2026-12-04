import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { calculators, formatResult, getCalculator } from "@/lib/calculators";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

import { decisionGuides } from "@/lib/decision-guides";
import { downloadCsv } from "@/lib/decision-model";

const englishSlugs: Record<string,string> = {"margen": "profit-margin", "punto-de-equilibrio": "break-even", "ebitda": "ebitda", "roi": "roi", "cac": "cac", "ltv": "ltv", "precio-de-venta": "selling-price", "rentabilidad": "profitability"};

const guides: Record<string, [string, string, string]> = {
  margen: [
    "El margen bruto mide qué porcentaje del precio queda después del coste directo. El markup expresa ese mismo beneficio respecto al coste, no al precio.",
    "Si vendes por 100 € y el coste es 60 €, obtienes 40 € por unidad, un margen del 40 % y un markup del 66,67 %.",
    "Usa precios y costes sin IVA recuperable. Incluye los costes directos pertinentes, como transporte o comisiones si corresponden. Un margen bruto positivo no garantiza beneficio neto.",
  ],
  "punto-de-equilibrio": [
    "El punto de equilibrio estima las unidades necesarias para cubrir los costes fijos con el margen de contribución unitario.",
    "Con 10.000 € de costes fijos mensuales, precio de 50 € y coste variable de 30 €, necesitas vender 500 unidades y facturar 25.000 €.",
    "El precio debe superar el coste variable. Mantén el mismo periodo para los costes y las ventas. Si hay varios productos, considera su mezcla de ventas; este modelo supone un único margen unitario.",
  ],
  ebitda: [
    "El EBITDA aproxima el resultado operativo antes de intereses, impuestos, depreciaciones y amortizaciones. El margen EBITDA divide ese resultado entre los ingresos.",
    "Con ingresos de 500.000 €, costes de ventas de 200.000 € y otros gastos operativos de 150.000 €, el EBITDA es 150.000 € y el margen es 30 %.",
    "Excluye depreciaciones y amortizaciones también del coste de ventas, cuando estén incluidas. Evita contabilizar un coste dos veces. El EBITDA no equivale al flujo de caja ni tiene una definición contable universal.",
  ],
  roi: [
    "El ROI compara el resultado económico incremental de una inversión con el importe invertido.",
    "Si inviertes 5.000 € y recuperas 8.000 € netos de otros costes atribuibles, el beneficio es 3.000 € y el ROI es 60 %.",
    "Incluye los costes atribuibles y utiliza un horizonte comparable. Si introduces ventas brutas sin deducir costes adicionales, el resultado puede sobreestimar la rentabilidad. El ROI simple no considera el valor temporal del dinero.",
  ],
  cac: [
    "El coste de adquisición de clientes distribuye los gastos comerciales y de marketing entre los nuevos clientes captados.",
    "Con 8.000 € de marketing, 4.000 € de ventas y 60 clientes nuevos, el CAC es 200 € por cliente.",
    "Usa periodos coherentes y ten en cuenta el retraso entre gasto y conversión. Incluye los costes de personal pertinentes y excluye clientes existentes del denominador.",
  ],
  ltv: [
    "El LTV aproxima el margen bruto esperado durante la relación con un cliente recurrente, usando una tasa de abandono mensual constante.",
    "Con 50 € de ingreso mensual, margen bruto del 70 % y churn del 5 %, el LTV estimado es 700 €. Con un CAC de 200 €, el ratio es 3,5 y la vida media estimada es 20 meses.",
    "Este modelo supone ingresos, margen y churn constantes; no descuenta flujos futuros. No es adecuado para churn cero ni para negocios sin recurrencia estable. Un CAC cero no permite interpretar el ratio.",
  ],
  "precio-de-venta": [
    "Calcula el precio sin impuestos necesario para obtener un margen bruto objetivo sobre el precio de venta.",
    "Con un coste de 40 € y margen objetivo del 35 %, el precio sin IVA es aproximadamente 61,54 €. Con un IVA del 21 %, el precio final es 74,46 €.",
    "El margen objetivo debe ser inferior al 100 %. Introduce el impuesto aplicable y verifica sus reglas en tu jurisdicción. Redondear el precio puede modificar ligeramente el margen alcanzado.",
  ],
  rentabilidad: [
    "El ROE relaciona el beneficio neto con los fondos propios. Esta calculadora utiliza el beneficio neto sobre activos para el ROA; otras metodologías emplean el resultado operativo.",
    "Con 60.000 € de beneficio neto, 300.000 € de fondos propios y 750.000 € de activos, el ROE es 20 % y el ROA es 8 %.",
    "Usa balances medios del periodo cuando sea posible. Los fondos propios nulos o negativos dificultan la interpretación del ROE. Compara empresas con criterios contables y periodos equivalentes.",
  ],
};

export const Route = createFileRoute("/calculadoras/$slug")({
  loader: ({ params }) => {
    const c = getCalculator(params.slug);
    if (!c) throw notFound();
    return { slug: c.slug };
  },
  head: ({ params }) => {
    const c = getCalculator(params.slug);
    const title = c
      ? `Calculadora de ${c.name} — BusinessCalc`
      : "Calculadora no encontrada — BusinessCalc";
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
      links: c
        ? [{ rel: "canonical", href: `https://businesscalc-e1j.pages.dev/calculadoras/${c.slug}` }, {rel:"alternate",hrefLang:"es",href:`https://businesscalc-e1j.pages.dev/calculadoras/${c.slug}`},{rel:"alternate",hrefLang:"en",href:`https://businesscalc-e1j.pages.dev/en/calculators/${englishSlugs[c.slug]}`},{rel:"alternate",hrefLang:"x-default",href:`https://businesscalc-e1j.pages.dev/calculadoras/${c.slug}`}]
        : [],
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
  const sentEvents = useRef(new Set<string>());
  function track(name: "calculator_used" | "result_generated" | "download_requested") {
    try {
      const w = window as Window & { dataLayer?: unknown[]; google_tag_manager?: Record<string, unknown>; googlefc?: { ConsentModePurposeStatusEnum?: { CONSENT_MODE_PURPOSE_STATUS_GRANTED?: number }; getGoogleConsentModeValues?: () => { analyticsStoragePurposeConsentStatus?: number } } };
      const status = w.googlefc?.ConsentModePurposeStatusEnum?.CONSENT_MODE_PURPOSE_STATUS_GRANTED;
      if (sentEvents.current.has(name) || location.hostname !== "businesscalc-e1j.pages.dev" || (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl === true || typeof status !== "number" || w.googlefc?.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus !== status || !w.google_tag_manager?.["GTM-K2ZHS7DB"] || !Array.isArray(w.dataLayer)) return;
      w.dataLayer.push({event: name}); sentEvents.current.add(name);
    } catch (_) { /* Analytics must not interfere with calculations. */ }
  }
  const [values, setValues] = useState<Record<string, number>>(
    Object.fromEntries(c.fields.map((f) => [f.key, f.default])),
  );
  const isInvalid = (values: Record<string, number>) =>
    c.fields.some((f) => !Number.isFinite(values[f.key])) ||
    (slug === "margen" && ((values["precio"] ?? NaN) <= 0 || (values["coste"] ?? NaN) < 0)) ||
    (slug === "punto-de-equilibrio" &&
      ((values["fijos"] ?? NaN) < 0 ||
        (values["variable"] ?? NaN) < 0 ||
        (values["precio"] ?? NaN) <= (values["variable"] ?? NaN))) ||
    (slug === "ebitda" &&
      ((values["ingresos"] ?? NaN) < 0 ||
        (values["cogs"] ?? NaN) < 0 ||
        (values["opex"] ?? NaN) < 0)) ||
    (slug === "roi" && (values["inversion"] ?? NaN) <= 0) ||
    (slug === "cac" &&
      ((values["clientes"] ?? NaN) <= 0 ||
        !Number.isInteger(values["clientes"] ?? NaN) ||
        (values["marketing"] ?? NaN) < 0 ||
        (values["ventas"] ?? NaN) < 0)) ||
    (slug === "ltv" &&
      ((values["churn"] ?? NaN) <= 0 ||
        (values["churn"] ?? NaN) > 100 ||
        (values["margen"] ?? NaN) < 0 ||
        (values["margen"] ?? NaN) > 100 ||
        (values["cac"] ?? NaN) < 0 ||
        (values["ticket"] ?? NaN) < 0)) ||
    (slug === "precio-de-venta" &&
      ((values["margen"] ?? NaN) >= 100 ||
        (values["margen"] ?? NaN) < 0 ||
        (values["coste"] ?? NaN) < 0 ||
        (values["iva"] ?? NaN) < 0)) ||
    (slug === "rentabilidad" &&
      ((values["fondos"] ?? NaN) <= 0 || (values["activos"] ?? NaN) <= 0));
  const getResults = (values: Record<string, number>) =>
    isInvalid(values)
      ? []
      : c
          .compute(values)
          .filter(
            (r) =>
              !(slug === "ltv" && (values["cac"] ?? NaN) === 0 && r.format === "x") &&
              !(slug === "margen" && (values["coste"] ?? NaN) === 0 && r.label === "Markup") &&
              !(slug === "ebitda" && (values["ingresos"] ?? NaN) === 0 && r.format === "pct"),
          );
  const invalid = isInvalid(values);
  const results = getResults(values);
  const detail = decisionGuides[slug];
  const variants = detail
    ? [
        { name: detail.low, factor: 0.9 },
        { name: "Datos actuales", factor: 1 },
        { name: detail.high, factor: 1.1 },
      ].map((v) => {
        const value = (values[detail.field] ?? NaN) * v.factor;
        const input = {
          ...values,
          [detail.field]: detail.field === "clientes" ? Math.round(value) : value,
        };
        return { ...v, input, results: getResults(input) };
      })
    : [];
  const guide = guides[slug];
  return (
    <div className="min-h-screen">
      <SiteHeader englishHref={`/en/calculators/${englishSlugs[slug]}`} />
      <main className="mx-auto max-w-6xl px-6 py-14">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Todas las calculadoras
        </Link>
        <h1 className="mt-6 font-display text-4xl md:text-6xl">{c.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{c.description}</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <form
            className="space-y-5 rounded-2xl border bg-card p-6"
            onSubmit={(e) => e.preventDefault()}
          >
            {c.fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm font-medium">{f.label}</span>
                <div className="mt-1.5 flex items-center rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring">
                  <input
                    type="number"
                    step={f.key === "clientes" ? 1 : "any"}
                    inputMode="decimal"
                    value={Number.isNaN(values[f.key]) ? "" : values[f.key]}
                    onChange={(e) => {
                      const next = { ...values, [f.key]: parseFloat(e.target.value) };
                      setValues(next);
                      if (e.nativeEvent.isTrusted) {
                        track("calculator_used");
                        try { if (!isInvalid(next) && getResults(next).length > 0) track("result_generated"); } catch (_) { /* no valid result */ }
                      }
                    }}
                    className="w-full bg-transparent px-3 py-2.5 font-mono outline-none"
                  />
                  {f.suffix && (
                    <span className="px-3 font-mono text-sm text-muted-foreground">{f.suffix}</span>
                  )}
                </div>
              </label>
            ))}
            <p className="border-t pt-4 font-mono text-xs text-muted-foreground">{c.formula}</p>
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm hover:bg-accent"
              onClick={() => setValues(Object.fromEntries(c.fields.map((f) => [f.key, f.default])))}
            >
              Restablecer ejemplo
            </button>
          </form>
          <div className="result-panel" aria-live="polite">
            <span className="eyebrow opacity-70">Resultado</span>
            {invalid && (
              <p role="status" className="mt-6">
                Revisa los importes y denominadores: con estos datos no se puede calcular un
                resultado interpretable.
              </p>
            )}
            {!invalid &&
              ((slug === "margen" && (values["coste"] ?? NaN) === 0) ||
                (slug === "ebitda" && (values["ingresos"] ?? NaN) === 0) ||
                (slug === "ltv" && (values["cac"] ?? NaN) === 0)) && (
                <p className="mt-4 text-sm">Se omite el indicador cuyo denominador es cero.</p>
              )}
            <dl className="mt-6 space-y-6">
              {results.map((r) => (
                <div key={r.label}>
                  <dt className="text-sm opacity-80">{r.label}</dt>
                  <dd className="break-words font-mono text-3xl md:text-4xl">{formatResult(r)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {detail && (
          <section className="mt-10 rounded-2xl border bg-card p-5 md:p-7">
            <p className="eyebrow text-primary">Análisis de sensibilidad</p>
            <h2 className="mt-2 font-display text-3xl">{detail.question}</h2>
            <p className="mt-3 text-muted-foreground">{detail.method}</p>
            {!invalid && (
              <>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="p-3">Escenario</th>
                        <th className="p-3">Variable</th>
                        {results.map((r) => (
                          <th key={r.label} className="p-3">
                            {r.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {variants.map((v) => (
                        <tr key={v.name} className="border-b">
                          <th scope="row" className="p-3 text-left">
                            {v.name}
                          </th>
                          <td className="p-3">
                            {new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(
                              v.input[detail.field] ?? NaN,
                            )}{" "}
                            {c.fields.find((f) => f.key === detail.field)?.suffix}
                          </td>
                          {results.map((r) => {
                            const result = v.results.find((x) => x.label === r.label);
                            return (
                              <td key={r.label} className="p-3">
                                {result ? formatResult(result) : "No aplicable"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  className="mt-5 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent"
                  onClick={(e) => {
                    downloadCsv("businesscalc-" + slug + ".csv", [
                      ["Entradas", "Valor"],
                      ...c.fields.map((f) => [f.label, values[f.key] ?? "No aplicable"]),
                      [],
                      ["Escenario", ...results.map((r) => r.label)],
                      ...variants.map((v) => [
                        v.name,
                        ...results.map(
                          (r) =>
                            v.results.find((x) => x.label === r.label)?.value ?? "No aplicable",
                        ),
                      ]),
                    ]);
                    if (e.nativeEvent.isTrusted) track("download_requested");
                  }}
                >
                  Descargar cálculo y escenarios CSV
                </button>
              </>
            )}
          </section>
        )}
        {guide && (
          <section className="mt-14 max-w-3xl space-y-4" aria-labelledby="guide-heading">
            <h2 id="guide-heading" className="font-display text-3xl">
              Cómo interpretar el cálculo de {c.name}
            </h2>
            <p>{guide[0]}</p>
            <h3 className="font-display text-2xl">Ejemplo práctico</h3>
            <p>{guide[1]}</p>
            <h3 className="font-display text-2xl">Supuestos y límites</h3>
            <p>{guide[2]}</p>
          </section>
        )}
        {detail && (
          <section className="mt-14 space-y-5" aria-labelledby="case-heading">
            <p className="eyebrow text-primary">Caso práctico · datos ficticios</p>
            <h2 id="case-heading" className="font-display text-3xl">
              {detail.caseTitle}
            </h2>
            <p className="max-w-3xl">{detail.caseText}</p>
            <div className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-secondary text-left">
                    <th className="p-3">Alternativa</th>
                    <th className="p-3">Dato 1</th>
                    <th className="p-3">Dato 2</th>
                    <th className="p-3">Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.caseRows.map((row) => (
                    <tr key={row[0]} className="border-b last:border-0">
                      {row.map((cell, i) =>
                        i === 0 ? (
                          <th scope="row" key={i} className="p-3 text-left font-medium">
                            {cell}
                          </th>
                        ) : (
                          <td key={i} className="p-3">
                            {cell}
                          </td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl bg-secondary p-5">
              <h3 className="font-display text-xl">Qué decisión permite tomar</h3>
              <p className="mt-2">{detail.takeaway}</p>
            </div>
            <h3 className="font-display text-2xl">Antes de usar el resultado</h3>
            <ul className="max-w-3xl list-disc space-y-2 pl-5">
              {detail.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            {detail.sources && (
              <p className="text-sm text-muted-foreground">
                Referencia:{" "}
                {detail.sources.map((source) => (
                  <a className="underline" key={source.url} href={source.url}>
                    {source.name}
                  </a>
                ))}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Edición de diciembre de 2026. ¿Detectas un error?{" "}
              <a className="underline" href="/contacto">
                Envíanos una corrección.
              </a>{" "}
              Los cálculos son orientativos, no recomendaciones financieras personalizadas.
            </p>
          </section>
        )}
        <nav className="mt-14">
          <p className="eyebrow">Otras calculadoras</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {calculators
              .filter((o) => o.slug !== slug)
              .map((o) => (
                <Link
                  key={o.slug}
                  to="/calculadoras/$slug"
                  params={{ slug: o.slug }}
                  className="rounded-full border px-4 py-1.5 text-sm hover:bg-accent"
                >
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
