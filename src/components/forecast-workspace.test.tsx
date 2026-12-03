import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { ForecastWorkspace } from "./forecast-workspace";
describe("interacción del planificador anual", () => {
  beforeEach(() => localStorage.clear());
  it("permite añadir y eliminar un producto y cambiar plazos", () => {
    render(<ForecastWorkspace />);
    const cash = screen.getByText("Caja al cierre").parentElement!.textContent;
    fireEvent.click(screen.getByRole("button", { name: "Añadir" }));
    expect(screen.getByLabelText("Producto 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar producto 3" }));
    expect(screen.queryByLabelText("Producto 3")).toBeNull();
    fireEvent.change(screen.getByLabelText("Plazo de cobro"), { target: { value: "2" } });
    expect(screen.getByText("Caja al cierre").parentElement!.textContent).not.toBe(cash);
  });
  it("guarda proyectos, recupera, duplica y elimina", () => {
    const { unmount } = render(<ForecastWorkspace />);
    fireEvent.change(screen.getByLabelText("Nombre del proyecto"), {
      target: { value: "Agencia prueba" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Guardar proyecto$/ }));
    expect(screen.getByText("Proyecto guardado en este navegador.")).toBeTruthy();
    unmount();
    render(<ForecastWorkspace />);
    const select = screen.getByLabelText("Recuperar proyecto guardado");
    const option = within(select).getByRole("option", {
      name: "Agencia prueba",
    }) as HTMLOptionElement;
    fireEvent.change(select, { target: { value: option.value } });
    expect((screen.getByLabelText("Nombre del proyecto") as HTMLInputElement).value).toBe(
      "Agencia prueba",
    );
    fireEvent.change(screen.getByLabelText("Nombre del proyecto"), {
      target: { value: "Copia prueba" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar como copia" }));
    expect(within(select).getByRole("option", { name: "Copia prueba" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar guardado" }));
    expect(within(select).queryByRole("option", { name: "Copia prueba" })).toBeNull();
    expect(within(select).getByRole("option", { name: "Agencia prueba" })).toBeTruthy();
  });
  it("calcula desviaciones reales sin modificar proyección", () => {
    render(<ForecastWorkspace />);
    const annual = screen.getByText("Ingresos anuales").parentElement!.textContent;
    fireEvent.click(screen.getByRole("button", { name: "Añadir datos reales" }));
    fireEvent.change(screen.getByLabelText("Ingresos reales Ene"), { target: { value: "10000" } });
    fireEvent.change(screen.getByLabelText("Costes reales Ene"), { target: { value: "6000" } });
    expect(screen.getByText(/Desviación acumulada de meses completos:/).textContent).not.toContain(
      "—",
    );
    expect(screen.getByText("Ingresos anuales").parentElement!.textContent).toBe(annual);
  });
});
