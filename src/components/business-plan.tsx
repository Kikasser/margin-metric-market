import { useState } from "react";
import {
  decimal,
  money,
  evaluatePlan,
  examplePlan,
  downloadCsv,
  type Plan,
} from "@/lib/decision-model";

const fields: { key: keyof Plan; label: string; unit: string }[] = [
  { key: "price", label: "Precio por unidad", unit: "€" },
  { key: "variable", label: "Coste variable por unidad", unit: "€" },
  { key: "fixed", label: "Costes fijos mensuales", unit: "€" },
  { key: "units", label: "Ventas mensuales", unit: "uds." },
  { key: "discount", label: "Descuento sobre precio", unit: "%" },
  { key: "investment", label: "Inversión inicial", unit: "€" },
];
const presets = [
  { name: "Comercio", values: examplePlan },
  {
    name: "Servicios",
    values: { price: 450, variable: 85, fixed: 2800, units: 12, discount: 0, investment: 4200 },
  },
  {
    name: "Suscripción",
    values: { price: 39, variable: 9, fixed: 4700, units: 200, discount: 0, investment: 12000 },
  },
];
export function BusinessPlan() {
  const [p, setP] = useState<Plan>(examplePlan);
  const [shock, setShock] = useState(20);
  const r = evaluatePlan(p);
  const scenarios = r
    ? [
        { label: "Conservador", p: { ...p, units: Math.floor(p.units * (1 - shock / 100)) } },
        { label: "Base", p },
        { label: "Optimista", p: { ...p, units: Math.floor(p.units * (1 + shock / 100)) } },
      ].map((s) => ({ ...s, r: evaluatePlan(s.p)! }))
    : [];
  return (
    <section id="simulador" className="scroll-mt-6 rounded-3xl border bg-card p-5 md:p-8">
      <p className="eyebrow text-primary">Laboratorio de decisiones</p>
      <h2 className="mt-2 font-display text-3xl md:text-4xl">Simulador mensual de rentabilidad</h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Comprueba si un producto, servicio o suscripción cubre sus costes; compara el efecto de un
        cambio de volumen antes de comprometer dinero. Los ejemplos son ficticios, utiliza tus
        propios datos sin IVA.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {presets.map((s) => (
          <button
            key={s.name}
            type="button"
            className="rounded-full border px-4 py-2 text-sm hover:bg-accent"
            onClick={() => setP({ ...s.values })}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <label className="block" key={f.key}>
              <span className="text-sm font-medium">{f.label}</span>
              <div className="mt-1 flex items-center rounded-lg border bg-background">
                <input
                  type="number"
                  min="0"
                  max={f.key === "discount" ? 100 : undefined}
                  step={f.key === "units" ? 1 : "any"}
                  value={Number.isNaN(p[f.key]) ? "" : p[f.key]}
                  onChange={(e) => setP({ ...p, [f.key]: e.target.valueAsNumber })}
                  className="min-w-0 w-full px-3 py-3 font-mono outline-none focus:ring-2 focus:ring-primary rounded-lg"
                />
                <span className="px-3 text-xs text-muted-foreground">{f.unit}</span>
              </div>
            </label>
          ))}
          <label className="sm:col-span-2 text-sm">
            Variación de ventas: ±{shock}%
            <input
              aria-label="Variación de ventas"
              type="range"
              min="5"
              max="50"
              step="5"
              value={shock}
              onChange={(e) => setShock(+e.target.value)}
              className="mt-2 block w-full accent-primary"
            />
          </label>
        </div>
        <div className="rounded-2xl bg-primary p-6 text-primary-foreground" aria-live="polite">
          {!r ? (
            <p>
              Revisa los campos: el precio debe ser positivo, el descuento entre 0 y 100 y las
              unidades enteras.
            </p>
          ) : (
            <>
              <p className="text-sm opacity-80">Resultado operativo mensual estimado</p>
              <p className="mt-2 break-words font-mono text-4xl">{money(r.operating)}</p>
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                {[
                  ["Ingresos", money(r.revenue)],
                  ["Contribución por unidad", money(r.contribution)],
                  [
                    "Umbral de ventas",
                    r.breakEven === null ? "No alcanzable" : decimal(r.breakEven) + " uds.",
                  ],
                  ["Margen operativo", r.margin === null ? "—" : decimal(r.margin) + " %"],
                  ["Colchón de ventas", r.safety === null ? "—" : decimal(r.safety) + " %"],
                  ["Recuperación simple", r.payback === null ? "—" : decimal(r.payback) + " meses"],
                ].map(([label, value]) => (
                  <div key={label} className="border-t border-white/30 pt-3">
                    <p className="opacity-80">{label}</p>
                    <p className="mt-1 font-mono text-lg">{value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm">
                {r.contribution <= 0
                  ? "Cada venta no aporta margen positivo. Revisa el precio o coste variable antes de aumentar volumen."
                  : r.operating < 0
                    ? "El volumen previsto no cubre los costes fijos. Estima el umbral de ventas y prueba una combinación de precio y costes."
                    : "El escenario cubre costes operativos. Comprueba si también soporta la caída de ventas del escenario conservador."}
              </p>
            </>
          )}
        </div>
      </div>
      {r && (
        <div className="mt-7">
          <h3 className="font-display text-2xl">¿Qué pasa si cambian las ventas?</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Escenario</th>
                  <th className="p-3">Unidades</th>
                  <th className="p-3">Facturación</th>
                  <th className="p-3">Resultado operativo</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => (
                  <tr key={s.label} className="border-b">
                    <th scope="row" className="p-3 text-left">
                      {s.label}
                    </th>
                    <td className="p-3">{decimal(s.p.units)}</td>
                    <td className="p-3">{money(s.r.revenue)}</td>
                    <td
                      className={
                        "p-3 font-medium " + (s.r.operating < 0 ? "text-red-700" : "text-primary")
                      }
                    >
                      {money(s.r.operating)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv("businesscalc-escenarios.csv", [
                [
                  "Escenario",
                  "Unidades",
                  "Precio neto EUR",
                  "Coste variable unitario EUR",
                  "Coste fijo EUR",
                  "Ingresos EUR",
                  "Resultado EUR",
                ],
                ...scenarios.map((s) => [
                  s.label,
                  s.p.units,
                  s.r.netPrice,
                  s.p.variable,
                  s.p.fixed,
                  s.r.revenue,
                  s.r.operating,
                ]),
              ])
            }
            className="mt-5 rounded-lg border px-4 py-2 font-medium hover:bg-accent"
          >
            Descargar escenarios CSV
          </button>
        </div>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Modelo de un único producto o servicio: resultado = unidades × (precio tras descuento −
        coste variable) − costes fijos. No incluye deuda, impuestos, depreciación, cobros diferidos
        ni estacionalidad. El plazo de recuperación es una aproximación que supone resultado
        operativo constante convertido íntegramente en caja; no es una proyección de tesorería.
      </p>
    </section>
  );
}
