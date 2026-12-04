import {getCalculator} from "./calculators.js";
export function calculate(slug        , values                        ) {
const c=getCalculator(slug) ;
  const isInvalid = (values                        ) =>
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
  const getResults = (values                        ) =>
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

return getResults(values);
}
