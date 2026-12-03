import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { BusinessPlan } from "./business-plan";
describe("interacción del simulador", () => {
  it("permite cambiar de negocio y actualizar las cifras", () => {
    render(<BusinessPlan />);
    expect(screen.getAllByText(/1480,00\s€/)[0]).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Servicios" }));
    fireEvent.change(screen.getByLabelText("Ventas mensuales", { exact: false }), {
      target: { value: "20" },
    });
    expect(screen.getAllByText(/4500,00\s€/).length).toBeGreaterThan(0);
  });
});
