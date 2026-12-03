import { useState } from "react";
import { evaluatePlan, examplePlan, money } from "@/lib/decision-model";
import { ArrowUpRight, ChartNoAxesCombined, Wallet, Scale, LockKeyhole, ChevronRight } from "lucide-react";

const euro = (x:number) => new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(x);
export function PremiumHero() {
  const [units,setUnits] = useState(examplePlan.units);
  const p = {...examplePlan,units};
  const r = evaluatePlan(p)!;
  const costs = units*p.variable + p.fixed;
  const max = Math.max(r.revenue,costs,1);
  return <>
    <section className="bc-hero">
      <div className="bc-hero-copy">
        <div className="bc-kicker"><span className="bc-rule"/> INTELIGENCIA FINANCIERA · PARA EMPRESAS</div>
        <h1>El arte de decidir <em>con números.</em></h1>
        <p>Convierte tus cifras en claridad. Planifica tu negocio, proyecta la tesorería y evalúa la rentabilidad antes de tomar la próxima gran decisión.</p>
        <div className="bc-hero-actions">
          <a href="#plan-anual" className="bc-gold-button">Crear mi plan anual <ArrowUpRight size={17}/></a>
          <a href="#calculadoras" className="bc-outline-button">Explorar herramientas <ChevronRight size={16}/></a>
        </div>
        <div className="bc-trust"><span><LockKeyhole size={14}/> Datos en tu dispositivo</span><span>Sin registro · Gratis</span></div>
      </div>
      <div className="bc-terminal">
        <div className="bc-terminal-top"><span className="bc-kicker"><span className="bc-live"/> PERSPECTIVA FINANCIERA</span><span className="bc-chip">SIMULACIÓN</span></div>
        <div className="bc-term-main"><span>Resultado operativo mensual</span><strong className={r.operating<0?"bc-negative":""}>{euro(r.operating)}</strong><small>{r.margin===null?"Sin facturación":r.margin.toLocaleString("es-ES",{maximumFractionDigits:1})+" % de margen operativo"}</small></div>
        <div className="bc-bars">
          <div><span>Ingresos</span><b>{euro(r.revenue)}</b><i><span style={{width:(r.revenue/max*100)+"%"}}/></i></div>
          <div><span>Costes totales</span><b>{euro(costs)}</b><i><span className="bc-cost-bar" style={{width:(costs/max*100)+"%"}}/></i></div>
        </div>
        <div className="bc-slide"><label htmlFor="bc-sales">Ventas al mes <strong>{units} uds.</strong></label><input id="bc-sales" type="range" min="40" max="320" step="5" value={units} onChange={e=>setUnits(+e.target.value)}/><div><span>40 uds.</span><span>320 uds.</span></div></div>
        <div className="bc-terminal-bottom"><div><span>Umbral de rentabilidad</span><strong>{r.breakEven} uds.</strong></div><div><span>Ingreso mensual</span><strong>{money(r.revenue)}</strong></div></div>
        <p className="bc-example">Ejemplo ilustrativo: 50 €/venta · 24 € coste variable · 3.200 € fijos.</p>
      </div>
    </section>
    <div className="bc-paths" aria-label="Empieza por tu objetivo">
      <a href="#plan-anual"><Wallet/><div><span>01 · PLANIFICACIÓN</span><strong>Proyectar el futuro</strong><small>Plan anual y flujo de caja</small></div><ChevronRight className="bc-path-arrow"/></a>
      <a href="#simulador"><ChartNoAxesCombined/><div><span>02 · RENTABILIDAD</span><strong>Mejorar los resultados</strong><small>Simulación de escenarios</small></div><ChevronRight className="bc-path-arrow"/></a>
      <a href="#calculadoras"><Scale/><div><span>03 · MÉTRICAS</span><strong>Medir con precisión</strong><small>8 modelos empresariales</small></div><ChevronRight className="bc-path-arrow"/></a>
    </div>
  </>;
}
