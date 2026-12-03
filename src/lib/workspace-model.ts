export type Product = { name: string; price: number; cost: number; units: number; growth: number };
export type Forecast = {
  name: string;
  products: Product[];
  fixed: number;
  opening: number;
  investment: number;
  delay: number;
  actuals: { revenue: number | null; costs: number | null }[];
};
export const templates: Record<string, Forecast> = {
  Comercio: {
    name: "Mi comercio",
    products: [
      { name: "Producto A", price: 50, cost: 24, units: 180, growth: 2 },
      { name: "Producto B", price: 85, cost: 40, units: 30, growth: 1 },
    ],
    fixed: 3200,
    opening: 8000,
    investment: 6000,
    delay: 0,
    actuals: [],
  },
  Servicios: {
    name: "Mi agencia",
    products: [
      { name: "Proyecto", price: 900, cost: 180, units: 7, growth: 2 },
      { name: "Mantenimiento", price: 120, cost: 30, units: 20, growth: 3 },
    ],
    fixed: 4200,
    opening: 10000,
    investment: 3000,
    delay: 1,
    actuals: [],
  },
  Suscripción: {
    name: "Mi servicio",
    products: [
      { name: "Plan básico", price: 29, cost: 8, units: 180, growth: 5 },
      { name: "Plan pro", price: 69, cost: 18, units: 40, growth: 4 },
    ],
    fixed: 4700,
    opening: 16000,
    investment: 10000,
    delay: 0,
    actuals: [],
  },
};
export function validForecast(p: Forecast) {
  const nonnegative = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1e10;
  return (
    typeof p.name === "string" &&
    p.name.length <= 100 &&
    Array.isArray(p.products) &&
    p.products.length > 0 &&
    p.products.length <= 12 &&
    [p.fixed, p.opening, p.investment].every(nonnegative) &&
    [0, 1, 2].includes(p.delay) &&
    p.products.every(
      (x) =>
        typeof x.name === "string" &&
        x.name.length <= 80 &&
        [x.price, x.cost, x.units].every(nonnegative) &&
        Number.isInteger(x.units) &&
        Number.isFinite(x.growth) &&
        x.growth >= -100 &&
        x.growth <= 100,
    ) &&
    Array.isArray(p.actuals) &&
    p.actuals.length <= 12 &&
    p.actuals.every((a) => a && [a.revenue, a.costs].every((n) => n === null || nonnegative(n)))
  );
}
export function forecast(p: Forecast, shift = 0) {
  if (!validForecast(p) || !Number.isFinite(shift) || shift < -100 || shift > 100) return null;
  let cash = p.opening - p.investment;
  const rows: {
    month: number;
    revenue: number;
    variable: number;
    fixed: number;
    operating: number;
    receipts: number;
    cash: number;
    actualRevenue: number | null;
    actualCosts: number | null;
  }[] = [];
  for (let i = 0; i < 12; i++) {
    const products = p.products.map((x) => ({
      ...x,
      volume: Math.round(x.units * (1 + shift / 100) * (1 + x.growth / 100) ** i),
    }));
    const revenue = products.reduce((sum, x) => sum + x.price * x.volume, 0);
    const variable = products.reduce((sum, x) => sum + x.cost * x.volume, 0);
    const operating = revenue - variable - p.fixed;
    const receipts = p.delay === 0 ? revenue : (rows[i - p.delay]?.revenue ?? 0);
    cash += receipts - variable - p.fixed;
    rows.push({
      month: i + 1,
      revenue,
      variable,
      fixed: p.fixed,
      operating,
      receipts,
      cash,
      actualRevenue: p.actuals[i]?.revenue ?? null,
      actualCosts: p.actuals[i]?.costs ?? null,
    });
  }
  const revenue = rows.reduce((s, r) => s + r.revenue, 0),
    operating = rows.reduce((s, r) => s + r.operating, 0);
  const first = rows[0]!,
    contribution = first.revenue - first.variable;
  const actualRows = rows.filter((r) => r.actualRevenue !== null && r.actualCosts !== null);
  return {
    rows,
    revenue,
    operating,
    closing: cash,
    minimumCash: Math.min(p.opening - p.investment, ...rows.map((r) => r.cash)),
    breakEven: contribution > 0 ? p.fixed / (contribution / first.revenue) : null,
    pending: rows.reduce((s, r) => s + r.revenue - r.receipts, 0),
    actualDelta: actualRows.length
      ? actualRows.reduce((s, r) => s + r.actualRevenue! - r.actualCosts! - r.operating, 0)
      : null,
  };
}
