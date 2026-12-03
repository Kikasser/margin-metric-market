import { describe, it, expect } from "vitest";
import { evaluatePlan, examplePlan } from "./decision-model";
describe("simulador mensual", () => {
  it("calcula ingresos, contribución, umbral y resultado", () => {
    const r = evaluatePlan(examplePlan)!;
    expect(r.revenue).toBe(9000);
    expect(r.contribution).toBe(26);
    expect(r.operating).toBe(1480);
    expect(r.breakEven).toBe(124);
  });
  it("sensibilidad ante caída de volumen", () =>
    expect(evaluatePlan({ ...examplePlan, units: 144 })?.operating).toBe(544));
  it("aplica descuentos antes de calcular contribución", () =>
    expect(evaluatePlan({ ...examplePlan, discount: 10 })?.contribution).toBe(21));
  it("no inventa equilibrio si cada venta genera pérdidas", () => {
    const r = evaluatePlan({ ...examplePlan, price: 20 })!;
    expect(r.breakEven).toBeNull();
    expect(r.payback).toBeNull();
    expect(r.operating).toBe(-3920);
  });
  it("rechaza entradas inválidas", () => {
    expect(evaluatePlan({ ...examplePlan, units: 1.1 })).toBeNull();
    expect(evaluatePlan({ ...examplePlan, discount: 101 })).toBeNull();
    expect(evaluatePlan({ ...examplePlan, price: NaN })).toBeNull();
  });
});
