export type Plan = {
  price: number;
  variable: number;
  fixed: number;
  units: number;
  discount: number;
  investment: number;
};
export const examplePlan: Plan = {
  price: 50,
  variable: 24,
  fixed: 3200,
  units: 180,
  discount: 0,
  investment: 6000,
};
export function evaluatePlan(p: Plan) {
  if (
    Object.values(p).some((n) => !Number.isFinite(n) || n < 0) ||
    p.price <= 0 ||
    p.discount > 100 ||
    !Number.isInteger(p.units)
  )
    return null;
  const netPrice = p.price * (1 - p.discount / 100);
  const contribution = netPrice - p.variable;
  const revenue = netPrice * p.units;
  const operating = contribution * p.units - p.fixed;
  const breakEven = contribution > 0 ? Math.ceil(p.fixed / contribution) : null;
  return {
    netPrice,
    contribution,
    revenue,
    operating,
    breakEven,
    margin: revenue > 0 ? (100 * operating) / revenue : null,
    payback: operating > 0 && p.investment > 0 ? p.investment / operating : null,
    safety: breakEven !== null && p.units > 0 ? (100 * (p.units - breakEven)) / p.units : null,
  };
}
export const money = (n: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(n);
export const decimal = (n: number) =>
  new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(n);
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(";"))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
