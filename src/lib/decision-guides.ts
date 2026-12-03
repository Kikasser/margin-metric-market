export type Guide = {
  question: string;
  field: string;
  low: string;
  high: string;
  method: string;
  checks: string[];
  caseTitle: string;
  caseText: string;
  caseRows: string[][];
  takeaway: string;
  sources?: { name: string; url: string }[];
};
export const decisionGuides: Record<string, Guide> = {
  margen: {
    question: "¿Cuánto margen pierdo si cambio el precio?",
    field: "precio",
    low: "Precio −10 %",
    high: "Precio +10 %",
    method:
      "Compara precios manteniendo el coste unitario constante. Si una rebaja aumenta ventas, calcula también el volumen adicional necesario para recuperar el mismo beneficio bruto.",
    checks: [
      "Parte del coste de adquisición neto de descuentos y añade el transporte de entrada si corresponde.",
      "Distingue margen bruto del margen de contribución: comisiones por venta, envíos y devoluciones pueden quedar fuera del primero.",
      "Usa el precio efectivo tras descuentos, no el precio de catálogo.",
    ],
    caseTitle: "Una tienda quiere lanzar una promoción",
    caseText:
      "Caso hipotético: vende 100 unidades al mes a 100 €, con coste unitario de 60 €. Se plantea bajar el precio a 90 €. Ignoramos cambios en costes fijos y demanda.",
    caseRows: [
      ["Precio normal", "100 €", "40 € por unidad", "4.000 € con 100 uds."],
      ["Promoción", "90 €", "30 € por unidad", "3.000 € con 100 uds."],
      ["Promoción con volumen compensatorio", "90 €", "30 € por unidad", "4.020 € con 134 uds."],
    ],
    takeaway:
      "Necesita al menos 134 unidades para conservar el beneficio bruto anterior: un aumento del 34 %. Si no hay evidencia de esa demanda, el descuento puede destruir margen aunque crezca la facturación.",
  },
  "punto-de-equilibrio": {
    question: "¿Qué ocurre si suben mis costes variables?",
    field: "variable",
    low: "Coste −10 %",
    high: "Coste +10 %",
    method:
      "El umbral cambia de forma no lineal cuando se estrecha la contribución unitaria. Si el precio es igual o inferior al coste variable, no hay volumen de equilibrio positivo.",
    checks: [
      "Incluye alquiler, nóminas fijas y seguros del periodo en los costes fijos.",
      "Separa comisiones, materiales y gastos por unidad de los gastos independientes de ventas.",
      "Compara el punto de equilibrio con la capacidad real; si necesitas 500 unidades y solo puedes atender 400, cambia el modelo.",
    ],
    caseTitle: "Un taller estudia contratar a otra persona",
    caseText:
      "Caso hipotético: precio de 50 €, coste variable de 30 €, costes fijos mensuales de 10.000 €. La contratación aumenta los costes fijos en 2.000 €.",
    caseRows: [
      ["Actual", "10.000 € fijos", "20 € contribución", "500 unidades"],
      ["Con contratación", "12.000 € fijos", "20 € contribución", "600 unidades"],
      ["Con contratación y precio de 55 €", "12.000 € fijos", "25 € contribución", "480 unidades"],
    ],
    takeaway:
      "La contratación exige 100 ventas adicionales al mes si no cambian los precios ni el coste variable. Valida demanda, capacidad y resistencia a cambios de precio.",
    sources: [
      {
        name: "SBA: explicación del punto de equilibrio",
        url: "https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point",
      },
    ],
  },
  ebitda: {
    question: "¿Cómo cambia el EBITDA si cambian los ingresos?",
    field: "ingresos",
    low: "Ingresos −10 %",
    high: "Ingresos +10 %",
    method:
      "La tabla mantiene costes constantes para aislar el efecto de ventas. No presupone que todos los costes sean fijos; si el coste de ventas varía proporcionalmente, introduce el coste actualizado.",
    checks: [
      "Conciliar con la cuenta de pérdidas y ganancias; gastos operativos y coste de ventas no deben duplicarse.",
      "Excluir D&A aunque esté incluida en partidas de producción o distribución.",
      "No usar EBITDA como caja disponible: faltan capital circulante, inversiones, deuda e impuestos.",
    ],
    caseTitle: "Una distribuidora revisa su cierre anual",
    caseText:
      "Caso hipotético: ingresos de 500.000 €, coste de ventas de 200.000 € y gastos operativos sin D&A de 150.000 €. Tiene 25.000 € de amortizaciones, 12.000 € de intereses y 20.000 € de impuestos.",
    caseRows: [
      ["EBITDA", "500.000 − 200.000 − 150.000", "150.000 €", "30 % de ventas"],
      ["EBIT", "150.000 − 25.000", "125.000 €", "25 % de ventas"],
      ["Beneficio neto simplificado", "125.000 − 12.000 − 20.000", "93.000 €", "18,6 % de ventas"],
    ],
    takeaway:
      "Los tres indicadores responden a preguntas diferentes. Una compra de existencias o una factura pendiente de cobro puede reducir la caja sin modificar directamente el EBITDA del periodo.",
  },
  roi: {
    question: "¿Qué retorno necesito para justificar la inversión?",
    field: "ganancia",
    low: "Retorno −10 %",
    high: "Retorno +10 %",
    method:
      "Se cambia el retorno incremental neto de otros costes, dejando constante el desembolso inicial. No se supone reinversión ni descuento temporal.",
    checks: [
      "Usa únicamente beneficios o ahorros atribuibles al proyecto, comparados con una alternativa sin inversión.",
      "Incluye mantenimiento, licencias y costes de implantación; no restes dos veces el desembolso inicial.",
      "Compara horizontes iguales. Un ROI del 30 % en cinco años no equivale a un 30 % anual.",
    ],
    caseTitle: "Una pyme decide automatizar informes",
    caseText:
      "Caso hipotético: implementación por 5.000 €. Estima 9.000 € de ahorro durante un año, con 1.000 € de mantenimiento. El retorno neto de otros costes es 8.000 €.",
    caseRows: [
      ["Conservador", "6.000 € ahorro − 1.000 mantenimiento", "5.000 € inversión", "0 %"],
      ["Base", "9.000 € ahorro − 1.000 mantenimiento", "5.000 € inversión", "60 %"],
      ["Optimista", "11.000 € ahorro − 1.000 mantenimiento", "5.000 € inversión", "100 %"],
    ],
    takeaway:
      "El escenario base genera 3.000 € de beneficio incremental. Si el ahorro representa tiempo liberado y no reducción de gasto, valida cómo se convierte en valor económico antes de aprobar la compra.",
  },
  cac: {
    question: "¿Qué sucede si cambia la captación de clientes?",
    field: "clientes",
    low: "Clientes −10 %",
    high: "Clientes +10 %",
    method:
      "Se redondean las altas a clientes enteros. El gasto permanece fijo para reflejar cambios de conversión, no cambios de presupuesto.",
    checks: [
      "Suma publicidad, equipo comercial, herramientas y agencias atribuibles a adquisición.",
      "Cuenta clientes nuevos que pagan, no registros gratuitos ni oportunidades de CRM.",
      "Alinea cohortes con el ciclo comercial: el gasto de enero puede generar clientes en marzo.",
    ],
    caseTitle: "Una empresa compara canales de adquisición",
    caseText:
      "Caso hipotético: compara dos canales durante un mismo ciclo comercial. La calidad y retención del cliente aún deben estudiarse.",
    caseRows: [
      ["Publicidad", "6.000 €", "30 clientes", "200 € CAC"],
      ["LinkedIn / ventas directas", "4.000 €", "10 clientes", "400 € CAC"],
      ["Combinado", "10.000 €", "40 clientes", "250 € CAC"],
    ],
    takeaway:
      "El CAC combinado no es la media simple de 200 y 400. Un canal aparentemente caro puede ser preferible si sus clientes generan más contribución o pagan antes.",
  },
  ltv: {
    question: "¿Qué impacto tiene la pérdida de clientes?",
    field: "churn",
    low: "Churn −10 % relativo",
    high: "Churn +10 % relativo",
    method:
      "Se modifica el churn mensual de forma relativa, no en puntos porcentuales. La supervivencia supuesta es geométrica y el margen por cliente constante.",
    checks: [
      "Usa churn de clientes y no churn de ingresos en este modelo.",
      "Mide ingresos y churn mensuales con la misma frecuencia. No uses churn anual directamente.",
      "El LTV estimado no está garantizado; comprueba cohortes reales y plazo de recuperación.",
    ],
    caseTitle: "Un SaaS evalúa invertir en retención",
    caseText:
      "Caso hipotético: cobra 50 € por cliente, con margen bruto del 70 % y CAC de 200 €. Compara tres tasas mensuales de abandono.",
    caseRows: [
      ["Churn 8 %", "12,5 meses esperados", "437,50 € LTV", "2,19× CAC"],
      ["Churn 5 %", "20 meses esperados", "700 € LTV", "3,50× CAC"],
      ["Churn 3 %", "33,33 meses esperados", "1.166,67 € LTV", "5,83× CAC"],
    ],
    takeaway:
      "Reducir el churn de 5 % a 3 % elevaría el LTV estimado en 466,67 €, bajo las hipótesis del modelo. Sin embargo, cualquier coste adicional de retención también reduce la contribución.",
  },
  "precio-de-venta": {
    question: "¿Cuánto debo cobrar si cambian mis costes?",
    field: "coste",
    low: "Coste −10 %",
    high: "Coste +10 %",
    method:
      "Se conserva la meta de margen y la tasa de impuesto. Con margen e impuesto constantes, el precio requerido cambia en la misma proporción que el coste; cuanto mayor sea el margen, mayor será el cambio absoluto.",
    checks: [
      "Incorpora costes directamente atribuibles antes de fijar el objetivo.",
      "El IVA no es margen: compara el precio neto con los costes netos.",
      "Valida precio frente a demanda y competencia. Un precio matemáticamente rentable puede no venderse.",
    ],
    caseTitle: "Un comercio descubre que aplica markup en lugar de margen",
    caseText:
      "Caso hipotético: coste de 40 € y objetivo de margen del 35 %. Confronta dos formas de fijar el precio y considera el redondeo.",
    caseRows: [
      ["Añadir 35 % al coste", "54,00 € netos", "14,00 € beneficio", "25,93 % margen"],
      ["Objetivo de margen 35 %", "61,54 € netos", "21,54 € beneficio", "35 % aproximado"],
      ["Precio redondeado 62 €", "62,00 € netos", "22,00 € beneficio", "35,48 % margen"],
    ],
    takeaway:
      "Añadir 35 % al coste no produce un margen del 35 %. Para un margen objetivo se divide el coste entre 1 menos el margen expresado como decimal.",
  },
  rentabilidad: {
    question: "¿Cómo cambian ROE y ROA si varía el beneficio?",
    field: "beneficio",
    low: "Beneficio × 0,9",
    high: "Beneficio × 1,1",
    method:
      "Se mantienen los activos y fondos propios. En empresas con pérdidas, los multiplicadores amplifican o reducen la pérdida; no representan automáticamente escenarios mejor o peor.",
    checks: [
      "Utiliza fondos propios y activos medios cuando dispongas de balances de inicio y cierre.",
      "Un ROE alto también puede deberse a poco patrimonio o a endeudamiento elevado.",
      "Compara empresas del mismo sector y con una definición de beneficio homogénea.",
    ],
    caseTitle: "Dos negocios con beneficios iguales y capital distinto",
    caseText:
      "Caso hipotético: ambas empresas ganan 60.000 €. La segunda utiliza más deuda para financiar activos iguales. Ignoramos diferencias fiscales y financieras.",
    caseRows: [
      ["Empresa A", "300.000 € fondos propios", "750.000 € activos", "ROE 20 % · ROA 8 %"],
      ["Empresa B", "150.000 € fondos propios", "750.000 € activos", "ROE 40 % · ROA 8 %"],
      [
        "Empresa B con mitad del beneficio",
        "150.000 € fondos propios",
        "750.000 € activos",
        "ROE 20 % · ROA 4 %",
      ],
    ],
    takeaway:
      "Un ROE mayor no prueba que la operación sea mejor; puede reflejar una estructura de capital más arriesgada. Contrasta rentabilidad con deuda, cobertura de intereses y liquidez.",
  },
};
