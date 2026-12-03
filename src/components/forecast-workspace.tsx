import { useEffect, useState } from "react";
import { Plus, Save, Download, Trash2, TrendingUp, Wallet, BarChart3, Layers } from "lucide-react";
import {
  forecast,
  templates,
  validForecast,
  type Forecast,
  type Product,
} from "@/lib/workspace-model";
import { money, downloadCsv } from "@/lib/decision-model";

const KEY = "businesscalc-forecast-v1";
type Saved = { id: string; plan: Forecast };
const initial = () => structuredClone(templates["Comercio"]!);
const fieldStyle =
  "mt-1 w-full min-w-0 rounded-lg border bg-background px-3 py-2.5 font-mono text-sm focus-visible:ring-2 focus-visible:ring-primary outline-none";
const button =
  "inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 font-medium text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-primary";
const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
function Num({
  label,
  value,
  onChange,
  min = 0,
  max = 1e10,
  step = "any",
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: string;
}) {
  return (
    <label className="block min-w-0 text-xs font-medium text-muted-foreground">
      {label}
      <input
        className={fieldStyle}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </label>
  );
}
function csvText(s: string) {
  return /^[\s]*[=+@-]/.test(s) ? "'" + s : s;
}
export function ForecastWorkspace() {
  const [p, setP] = useState<Forecast>(initial);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [active, setActive] = useState("");
  const [message, setMessage] = useState("");
  const [shift, setShift] = useState(20);
  const [showActual, setShowActual] = useState(false);
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(list))
        setSaved(
          list
            .filter((s: Saved) => s && typeof s.id === "string" && s.plan && validForecast(s.plan))
            .slice(0, 8),
        );
    } catch {
      setMessage("No se pudo leer el almacenamiento local.");
    }
  }, []);
  const result = forecast(p);
  const low = forecast(p, -shift),
    high = forecast(p, shift);
  const update = (patch: Partial<Forecast>) => setP((v) => ({ ...v, ...patch }));
  const edit = (i: number, patch: Partial<Product>) =>
    update({ products: p.products.map((x, j) => (i === j ? { ...x, ...patch } : x)) });
  function write(next: Saved[]) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setSaved(next);
      return true;
    } catch {
      setMessage("El navegador no permite guardar. Puedes descargar un CSV.");
      return false;
    }
  }
  function save(asNew = false) {
    if (!result) return;
    const id = (!asNew && active) || crypto.randomUUID();
    if ((asNew || !active) && saved.length >= 8) {
      setMessage("Límite de 8 proyectos. Elimina uno o actualiza uno existente.");
      return;
    }
    const next = [...saved.filter((s) => s.id !== id), { id, plan: structuredClone(p) }];
    if (write(next)) {
      setActive(id);
      setMessage("Proyecto guardado en este navegador.");
    }
  }
  function useTemplate(key: string) {
    setP(structuredClone(templates[key]!));
    setActive("");
    setMessage("Ejemplo cargado. No se ha modificado ningún proyecto guardado.");
  }
  function actual(i: number, key: "revenue" | "costs", value: number | null) {
    if (value !== null && (!Number.isFinite(value) || value < 0 || value > 1e10)) {
      setMessage("Introduce un importe real entre 0 y 10.000 millones de euros.");
      return;
    }
    const list = Array.from(
      { length: 12 },
      (_, j) => p.actuals[j] || { revenue: null, costs: null },
    );
    list[i] = { ...list[i]!, [key]: value };
    update({ actuals: list });
  }
  return (
    <section id="plan-anual" className="scroll-mt-6 rounded-3xl border bg-card overflow-hidden">
      <div className="bc-workspace-banner text-white p-5 md:p-9">
        <div className="flex flex-wrap justify-between gap-4 items-start">
          <div>
            <p className="text-emerald-300 text-xs font-semibold tracking-widest uppercase">
              Business workspace · Gratis
            </p>
            <h2 className="font-display text-3xl md:text-5xl mt-2">Tu negocio, mes a mes.</h2>
            <p className="mt-3 max-w-2xl text-slate-200">
              Modela hasta doce productos y servicios, anticipa la tesorería y prueba escenarios
              antes de tomar decisiones. No necesitas cuenta.
            </p>
          </div>
          <span className="rounded-full border border-white/25 px-4 py-2 text-xs">
            12 meses · EUR · En tu dispositivo
          </span>
        </div>
        {result && (
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Ingresos anuales", value: result.revenue, Icon: TrendingUp },
              { label: "Resultado operativo", value: result.operating, Icon: BarChart3 },
              { label: "Caja al cierre", value: result.closing, Icon: Wallet },
              { label: "Caja mínima", value: result.minimumCash, Icon: Layers },
            ].map(({ label, value, Icon }) => (
              <div key={label} className="rounded-xl bg-white/10 border border-white/10 p-3 md:p-4">
                <Icon size={17} className="text-emerald-300" />
                <p className="mt-2 text-xs text-slate-200">{label}</p>
                <p
                  className={
                    "mt-1 text-lg md:text-2xl font-mono break-words " +
                    (value < 0 ? "text-orange-200" : "text-white")
                  }
                >
                  {money(value)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-5 md:p-8 space-y-7">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-medium mr-2">Empezar con:</span>
          {Object.keys(templates).map((k) => (
            <button key={k} type="button" className={button} onClick={() => useTemplate(k)}>
              {k}
            </button>
          ))}
          <button
            className={button}
            onClick={() => {
              setP({
                name: "Nuevo proyecto",
                products: [{ name: "Producto 1", price: 0, cost: 0, units: 0, growth: 0 }],
                fixed: 0,
                opening: 0,
                investment: 0,
                delay: 0,
                actuals: [],
              });
              setActive("");
              setMessage("");
            }}
          >
            Desde cero
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <label className="text-xs font-medium text-muted-foreground">
            Nombre del proyecto
            <input
              className={fieldStyle}
              maxLength={100}
              value={p.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>
          <label className="text-xs font-medium text-muted-foreground">
            Recuperar proyecto guardado
            <select
              className={fieldStyle}
              value={active}
              onChange={(e) => {
                const s = saved.find((x) => x.id === e.target.value);
                if (s) {
                  setP(structuredClone(s.plan));
                  setActive(s.id);
                  setMessage("Proyecto recuperado.");
                } else setActive("");
              }}
            >
              <option value="">Sin proyecto seleccionado</option>
              {saved.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.plan.name || "Sin nombre"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="rounded-2xl border p-4 md:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-primary">01 / INGRESOS</p>
              <h3 className="font-display text-2xl">Productos y servicios</h3>
            </div>
            <button
              className={button}
              disabled={p.products.length >= 12}
              onClick={() =>
                update({
                  products: [
                    ...p.products,
                    { name: "Nuevo producto", price: 0, cost: 0, units: 0, growth: 0 },
                  ],
                })
              }
            >
              <Plus size={16} /> Añadir
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {p.products.map((x, i) => (
              <div
                key={i}
                className="grid gap-3 rounded-xl bg-secondary/55 p-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr_auto] items-end"
              >
                <label className="text-xs font-medium text-muted-foreground">
                  Producto {i + 1}
                  <input
                    className={fieldStyle}
                    value={x.name}
                    maxLength={80}
                    onChange={(e) => edit(i, { name: e.target.value })}
                  />
                </label>
                <Num
                  label="Precio neto (€)"
                  value={x.price}
                  onChange={(n) => edit(i, { price: n })}
                />
                <Num
                  label="Coste por unidad (€)"
                  value={x.cost}
                  onChange={(n) => edit(i, { cost: n })}
                />
                <Num
                  label="Ventas iniciales (uds.)"
                  value={x.units}
                  onChange={(n) => edit(i, { units: n })}
                  step="1"
                />
                <Num
                  label="Crecimiento mensual (%)"
                  value={x.growth}
                  min={-100}
                  max={100}
                  onChange={(n) => edit(i, { growth: n })}
                />
                <button
                  className={button}
                  aria-label={"Eliminar producto " + (i + 1)}
                  disabled={p.products.length === 1}
                  onClick={() => update({ products: p.products.filter((_, j) => i !== j) })}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow text-primary">02 / COSTES Y CAJA</p>
          <h3 className="font-display text-2xl mt-1">¿Cuándo entra y sale el dinero?</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Num
              label="Costes fijos mensuales (€)"
              value={p.fixed}
              onChange={(n) => update({ fixed: n })}
            />
            <Num
              label="Caja inicial (€)"
              value={p.opening}
              onChange={(n) => update({ opening: n })}
            />
            <Num
              label="Inversión inicial (€)"
              value={p.investment}
              onChange={(n) => update({ investment: n })}
            />
            <label className="text-xs font-medium text-muted-foreground">
              Plazo de cobro
              <select
                className={fieldStyle}
                value={p.delay}
                onChange={(e) => update({ delay: +e.target.value })}
              >
                <option value={0}>En el mes de venta</option>
                <option value={1}>Un mes después</option>
                <option value={2}>Dos meses después</option>
              </select>
            </label>
          </div>
        </div>
        {!result ? (
          <p role="alert" className="rounded-lg border border-red-400 p-4 text-red-300">
            Revisa los valores: las unidades deben ser enteras, los importes no negativos y el
            crecimiento entre −100 % y 100 %.
          </p>
        ) : (
          <>
            <div
              className={
                "rounded-xl border p-4 " +
                (result.minimumCash < 0
                  ? "bg-orange-50 text-orange-950 border-orange-300"
                  : "bg-emerald-50 text-emerald-950 border-emerald-200")
              }
            >
              <b>
                {result.minimumCash < 0
                  ? "Riesgo de falta de liquidez"
                  : "La caja proyectada no baja de cero"}
              </b>
              <p className="text-sm mt-1">
                {result.minimumCash < 0
                  ? "En el punto de menor caja faltarían " +
                    money(-result.minimumCash) +
                    ". Revisa la inversión, los cobros y los costes."
                  : "En los supuestos actuales, la caja mínima es " +
                    money(result.minimumCash) +
                    ". No equivale a una garantía."}{" "}
                Facturas pendientes al cierre: {money(result.pending)}.{" "}
                {result.breakEven !== null
                  ? "Ingresos mensuales de equilibrio estimados con la mezcla inicial: " +
                    money(result.breakEven) +
                    "."
                  : "No hay margen de contribución positivo en la mezcla inicial."}
              </p>
            </div>
            <div>
              <p className="eyebrow text-primary">03 / ANÁLISIS VISUAL</p>
              <h3 className="font-display text-2xl mt-1">Ingresos, costes y caja</h3>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border p-4">
                  <p className="text-sm font-medium">Ingresos vs. costes operativos</p>
                  <div className="mt-3 flex gap-4 text-xs">
                    <span className="text-emerald-300">■ Ingresos</span>
                    <span className="text-amber-300">■ Costes</span>
                  </div>
                  <div
                    className="mt-4 flex items-end h-40 gap-1"
                    aria-label="Gráfico mensual, datos detallados en la tabla inferior"
                  >
                    {result.rows.map((r) => {
                      const max = Math.max(
                        1,
                        ...result.rows.flatMap((m) => [m.revenue, m.fixed + m.variable]),
                      );
                      return (
                        <div
                          key={r.month}
                          className="flex flex-1 flex-col items-center gap-1 min-w-0"
                        >
                          <div className="h-32 w-full flex gap-0.5 items-end">
                            <div
                              className="bg-emerald-600 flex-1 rounded-t-sm"
                              style={{ height: (r.revenue / max) * 100 + "%" }}
                              title={money(r.revenue)}
                            />
                            <div
                              className="bg-amber-500 flex-1 rounded-t-sm"
                              style={{ height: ((r.fixed + r.variable) / max) * 100 + "%" }}
                              title={money(r.fixed + r.variable)}
                            />
                          </div>
                          <span className="text-[10px]">{r.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="rounded-xl border p-4">
                  <p className="text-sm font-medium">Saldo de tesorería mensual</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    La línea discontinua indica caja cero.
                  </p>
                  <svg
                    viewBox="0 0 360 150"
                    className="w-full h-40 mt-3"
                    role="img"
                    aria-label="Evolución de caja, valores en la tabla inferior"
                  >
                    {(() => {
                      const min = Math.min(0, ...result.rows.map((r) => r.cash)),
                        max = Math.max(0, ...result.rows.map((r) => r.cash)),
                        y = (v: number) => 130 - ((v - min) / (max - min || 1)) * 115;
                      return (
                        <>
                          <line
                            x1="12"
                            x2="348"
                            y1={y(0)}
                            y2={y(0)}
                            stroke="#a3a3a3"
                            strokeDasharray="4 4"
                          />
                          <polyline
                            points={result.rows
                              .map((r, i) => 12 + (i * 336) / 11 + "," + y(r.cash))
                              .join(" ")}
                            fill="none"
                            stroke="#047857"
                            strokeWidth="3"
                          />
                          {result.rows.map((r, i) => (
                            <circle
                              key={i}
                              cx={12 + (i * 336) / 11}
                              cy={y(r.cash)}
                              r="3"
                              fill={r.cash < 0 ? "#c2410c" : "#047857"}
                            >
                              <title>
                                {months[i]}: {money(r.cash)}
                              </title>
                            </circle>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-display text-2xl">Prueba tres escenarios</h3>
              <label className="block text-sm mt-3">
                Cambio en las unidades vendidas: ±{shift}%
                <input
                  aria-label="Variación anual de ventas"
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={shift}
                  onChange={(e) => setShift(+e.target.value)}
                  className="block w-full accent-primary mt-2"
                />
              </label>
              <div className="mt-4 grid sm:grid-cols-3 gap-3">
                {[
                  { n: "Conservador", r: low! },
                  { n: "Base", r: result },
                  { n: "Optimista", r: high! },
                ].map(({ n, r }) => (
                  <div key={n} className="rounded-xl border p-4">
                    <p className="text-sm font-medium">{n}</p>
                    <p className="text-xs text-muted-foreground mt-2">Resultado anual</p>
                    <p className="font-mono text-xl break-words">{money(r.operating)}</p>
                    <p className="text-xs mt-2">Caja mínima: {money(r.minimumCash)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h3 className="font-display text-2xl">Detalle de los 12 meses</h3>
                <button className={button} onClick={() => setShowActual((v) => !v)}>
                  {showActual ? "Ocultar seguimiento" : "Añadir datos reales"}
                </button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Los costes e ingresos reales son opcionales. La desviación se calcula solo en meses
                con ambos datos y no altera la previsión.
              </p>
              <div className="overflow-x-auto mt-3">
                <table className="w-full whitespace-nowrap text-sm">
                  <thead>
                    <tr className="text-left border-b text-muted-foreground">
                      {[
                        "Mes",
                        "Ingresos",
                        "Costes variables",
                        "Costes fijos",
                        "Resultado",
                        "Cobros",
                        "Caja",
                        ...(showActual
                          ? ["Ingresos reales", "Costes reales", "Desviación resultado"]
                          : []),
                      ].map((t) => (
                        <th key={t} scope="col" className="p-2">
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((r, i) => (
                      <tr key={r.month} className="border-b">
                        <th className="p-2 text-left" scope="row">
                          {months[i]}
                        </th>
                        {[r.revenue, r.variable, r.fixed, r.operating, r.receipts, r.cash].map(
                          (v, j) => (
                            <td
                              key={j}
                              className={"p-2 font-mono " + (v < 0 ? "text-red-300" : "")}
                            >
                              {money(v)}
                            </td>
                          ),
                        )}
                        {showActual && (
                          <>
                            <td className="p-2">
                              <input
                                aria-label={"Ingresos reales " + months[i]}
                                type="number"
                                min="0"
                                className="border rounded p-2 w-28"
                                value={r.actualRevenue ?? ""}
                                onChange={(e) =>
                                  actual(
                                    i,
                                    "revenue",
                                    e.target.value === "" ? null : e.target.valueAsNumber,
                                  )
                                }
                              />
                            </td>
                            <td className="p-2">
                              <input
                                aria-label={"Costes reales " + months[i]}
                                type="number"
                                min="0"
                                className="border rounded p-2 w-28"
                                value={r.actualCosts ?? ""}
                                onChange={(e) =>
                                  actual(
                                    i,
                                    "costs",
                                    e.target.value === "" ? null : e.target.valueAsNumber,
                                  )
                                }
                              />
                            </td>
                            <td className="p-2">
                              {r.actualRevenue !== null && r.actualCosts !== null
                                ? money(r.actualRevenue - r.actualCosts - r.operating)
                                : "—"}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {showActual && (
                <p className="mt-2 text-sm font-medium">
                  Desviación acumulada de meses completos:{" "}
                  {result.actualDelta === null ? "—" : money(result.actualDelta)}
                </p>
              )}
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            className={button + " bg-primary text-primary-foreground hover:bg-primary/90"}
            disabled={!result}
            onClick={() => save()}
          >
            <Save size={16} /> Guardar proyecto
          </button>
          {active && (
            <button
              className={button}
              disabled={!result || saved.length >= 8}
              onClick={() => save(true)}
            >
              Guardar como copia
            </button>
          )}
          <button
            className={button}
            disabled={!result}
            onClick={() =>
              result &&
              downloadCsv("businesscalc-plan-anual.csv", [
                ["Proyecto", csvText(p.name)],
                ["Supuestos", "EUR sin IVA", "Pago de costes en mes", "Cobro en meses", p.delay],
                ["Caja inicial", p.opening, "Inversión", p.investment],
                ["Producto", "Precio", "Coste", "Unidades iniciales", "Crecimiento %"],
                ...p.products.map((x) => [csvText(x.name), x.price, x.cost, x.units, x.growth]),
                [
                  "Mes",
                  "Ingresos",
                  "Costes variables",
                  "Costes fijos",
                  "Resultado",
                  "Cobros",
                  "Caja",
                  "Ingresos reales",
                  "Costes reales",
                ],
                ...result.rows.map((r) => [
                  r.month,
                  r.revenue,
                  r.variable,
                  r.fixed,
                  r.operating,
                  r.receipts,
                  r.cash,
                  r.actualRevenue ?? "",
                  r.actualCosts ?? "",
                ]),
              ])
            }
          >
            <Download size={16} /> Descargar CSV
          </button>
          {active && (
            <button
              className={button}
              onClick={() => {
                if (write(saved.filter((s) => s.id !== active))) {
                  setActive("");
                  setMessage(
                    "Proyecto eliminado del navegador. Los datos actuales permanecen en pantalla.",
                  );
                }
              }}
            >
              <Trash2 size={16} /> Eliminar guardado
            </button>
          )}
        </div>
        <p aria-live="polite" className="text-sm text-primary">
          {message}
        </p>
        <details className="rounded-xl border p-4">
          <summary className="font-medium cursor-pointer">
            Metodología, supuestos y privacidad
          </summary>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p>
              Unidades del mes = unidades iniciales × (1 + crecimiento mensual) elevado al número de
              meses transcurridos, redondeadas al entero más próximo. Ingresos = suma de precio ×
              unidades. Resultado operativo = ingresos − costes variables − costes fijos.
            </p>
            <p>
              La caja inicial se reduce al instante por la inversión. Los costes se pagan en el mes;
              los cobros se trasladan según el plazo indicado. No incluye IVA, impuestos,
              financiación, amortizaciones, existencias ni facturas previas al primer mes. El
              equilibrio usa la composición inicial de ventas y no es una garantía.
            </p>
            <p>
              Guardar conserva los datos únicamente en localStorage de este navegador. No se
              sincronizan ni se envían a la web. Puedes eliminar el proyecto o borrar los datos del
              sitio. No guardes datos confidenciales en dispositivos compartidos. Los supuestos de
              ejemplo son ficticios.
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
