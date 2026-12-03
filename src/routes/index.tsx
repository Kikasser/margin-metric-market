import { createFileRoute, Link } from "@tanstack/react-router";
import { calculators } from "@/lib/calculators";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { ForecastWorkspace } from "@/components/forecast-workspace";
import { BusinessPlan } from "@/components/business-plan";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BusinessCalc | Simulador financiero y calculadoras para pymes" },
      {
        name: "description",
        content:
          "Planifica tu negocio a 12 meses, simula rentabilidad y tesorería, compara escenarios de ventas y calcula precios, márgenes, EBITDA, ROI, CAC y LTV con fórmulas y casos prácticos.",
      },
      { property: "og:title", content: "BusinessCalc | Decide con números" },
      {
        property: "og:description",
        content:
          "Herramientas gratuitas de gestión para autónomos, comercios y equipos financieros.",
      },
      { property: "og:type", content: "website" },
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
      <main className="mx-auto max-w-6xl px-5 md:px-8">
        <section className="grid items-center gap-8 py-14 md:grid-cols-[1.3fr_0.7fr] md:py-20">
          <div>
            <p className="eyebrow text-primary">Finanzas prácticas para pequeñas empresas</p>
            <h1 className="mt-4 font-display text-5xl leading-[1.06] md:text-7xl">
              Antes de decidir, <em className="text-primary">haz los números.</em>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Evalúa precios, costes, rentabilidad y crecimiento. Compara decisiones con datos
              propios, descarga los resultados y entiende cómo se calculan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                className="rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground"
                href="#plan-anual"
              >
                Crear mi plan anual
              </a>
              <a
                className="rounded-xl border px-5 py-3 font-medium hover:bg-accent"
                href="#calculadoras"
              >
                Explorar calculadoras
              </a>
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-7 shadow-sm">
            <p className="eyebrow text-muted-foreground">Ejemplo ficticio · comercio</p>
            <p className="mt-5 text-sm">180 ventas al mes × 50 €</p>
            <p className="mt-1 font-mono text-4xl text-primary">9.000 €</p>
            <div className="my-5 h-3 overflow-hidden rounded-full bg-muted flex">
              <div className="bg-primary" style={{ width: "48%" }} />
              <div className="bg-amber-500" style={{ width: "35.56%" }} />
              <div className="bg-emerald-300" style={{ width: "16.44%" }} />
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>Costes variables</dt>
                <dd>4.320 €</dd>
              </div>
              <div className="flex justify-between">
                <dt>Costes fijos</dt>
                <dd>3.200 €</dd>
              </div>
              <div className="flex justify-between border-t pt-3 font-medium">
                <dt>Resultado operativo</dt>
                <dd className="text-primary">1.480 €</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Si vende 20 % menos, el resultado baja a 544 €. Prueba tus cifras en el simulador.
            </p>
          </div>
        </section>
        <ForecastWorkspace />
        <div className="mt-12">
          <BusinessPlan />
        </div>
        <section id="calculadoras" className="scroll-mt-6 py-16">
          <p className="eyebrow text-primary">Biblioteca de modelos</p>
          <h2 className="mt-2 font-display text-4xl">
            Ocho herramientas para decisiones concretas
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Cada modelo incluye fórmulas, análisis de sensibilidad y un caso resuelto. No necesitas
            registrarte.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {calculators.map((c, i) => (
              <Link
                key={c.slug}
                to="/calculadoras/$slug"
                params={{ slug: c.slug }}
                className="calc-tile group rounded-xl border"
              >
                <span className="eyebrow text-primary">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-display text-2xl">{c.short}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.description}</p>
                <span className="mt-6 text-sm font-medium text-primary group-hover:underline">
                  Abrir herramienta →
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section id="guia" className="grid gap-8 border-t py-14 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow text-primary">Guía de gestión</p>
            <h2 className="mt-3 font-display text-4xl">Cómo convertir indicadores en decisiones</h2>
            <p className="mt-3 text-muted-foreground">
              Un orden práctico para revisar un negocio cada mes, sin confundir liquidez con
              rentabilidad.
            </p>
          </div>
          <div className="space-y-6">
            {[
              [
                "1. Empieza por el margen unitario",
                "Separa costes variables de costes fijos. Calcula cuánto deja cada venta para financiar los gastos de estructura. Si el margen por unidad es negativo, crecer puede empeorar las pérdidas.",
                "margen",
              ],
              [
                "2. Valida el volumen mínimo",
                "Comprueba el punto de equilibrio frente a las ventas realmente alcanzables. Una tienda que necesita 124 ventas al mes y prevé 130 tiene poco colchón ante una caída de demanda.",
                "punto-de-equilibrio",
              ],
              [
                "3. Evalúa la inversión incremental",
                "Para una nueva máquina o campaña, compara el beneficio adicional con la inversión y los costes de mantenimiento. No atribuyas ingresos existentes al proyecto nuevo.",
                "roi",
              ],
              [
                "4. Controla la recurrencia y la caja",
                "En negocios recurrentes, compara margen de vida del cliente y CAC. Un cliente rentable puede tardar meses en recuperar su coste de captación. El EBITDA tampoco sustituye una previsión de cobros y pagos.",
                "ltv",
              ],
            ].map(([title, body, slug]) => (
              <article key={slug} className="border-b pb-5">
                <h3 className="font-display text-2xl">{title}</h3>
                <p className="mt-2">{body}</p>
                <Link
                  className="mt-3 inline-block text-sm font-medium text-primary underline"
                  to="/calculadoras/$slug"
                  params={{ slug: slug! }}
                >
                  Aplicar el cálculo
                </Link>
              </article>
            ))}
          </div>
        </section>
        <section className="mb-14 rounded-2xl bg-secondary p-7">
          <h2 className="font-display text-3xl">Metodología y transparencia</h2>
          <p className="mt-3">
            BusinessCalc utiliza modelos deterministas que puedes revisar en cada herramienta. Los
            casos son ilustrativos, no datos reales ni predicciones. Trabaja con importes sin IVA
            recuperable y periodos comparables; comprueba las hipótesis antes de tomar decisiones.
            Las cifras que introduces no se envían al servidor mediante nuestras herramientas.
          </p>
          <p className="mt-3">
            Si detectas una fórmula incorrecta o quieres sugerir un caso de uso,{" "}
            <a
              className="font-medium text-primary underline"
              href="mailto:franvidalmartinezz@gmail.com"
            >
              contacta con el responsable del sitio
            </a>
            . Edición de los modelos: diciembre de 2026.
          </p>
          <p className="mt-3 text-sm">
            Lecturas de referencia:{" "}
            <a
              className="underline"
              href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs"
            >
              SBA: planificación de costes iniciales
            </a>{" "}
            ·{" "}
            <a
              className="underline"
              href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point"
            >
              SBA: punto de equilibrio
            </a>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
