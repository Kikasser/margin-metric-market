import { describe, expect, it } from "vitest";
import { forecast, type Forecast } from "./workspace-model";
const p: Forecast = {
  name: "Test",
  products: [
    { name: "Uno", price: 10, cost: 4, units: 100, growth: 0 },
    { name: "Dos", price: 20, cost: 5, units: 50, growth: 0 },
  ],
  fixed: 1000,
  opening: 5000,
  investment: 1000,
  delay: 0,
  actuals: [],
};
describe("plan anual", () => {
  it("agrega productos y separa resultado de caja", () => {
    const r = forecast(p)!;
    expect(r.rows[0]?.revenue).toBe(2000);
    expect(r.rows[0]?.operating).toBe(350);
    expect(r.revenue).toBe(24000);
    expect(r.operating).toBe(4200);
    expect(r.closing).toBe(8200);
    expect(r.minimumCash).toBe(4000);
  });
  it("difiere cobros y contabiliza facturas pendientes", () => {
    const r = forecast({ ...p, delay: 2 })!;
    expect(r.rows[0]?.receipts).toBe(0);
    expect(r.rows[2]?.receipts).toBe(2000);
    expect(r.pending).toBe(4000);
    expect(r.closing).toBe(4200);
    expect(r.minimumCash).toBe(700);
  });
  it("calcula crecimiento, escenarios, desviación y cero ventas", () => {
    const g = {
      ...p,
      products: [{ name: "A", price: 10, cost: 4, units: 100, growth: 10 }],
      actuals: [{ revenue: 1200, costs: 1300 }],
    };
    const r = forecast(g)!;
    expect(r.rows[1]?.revenue).toBe(1100);
    expect(r.actualDelta).toBe(300);
    expect(forecast(g, -100)?.revenue).toBe(0);
    expect(forecast(g, -100)?.breakEven).toBeNull();
  });
  it("rechaza importes negativos e inputs inválidos", () => {
    expect(forecast({ ...p, fixed: -1 })).toBeNull();
    expect(forecast({ ...p, delay: 3 })).toBeNull();
    expect(forecast({ ...p, products: [] })).toBeNull();
  });
});
