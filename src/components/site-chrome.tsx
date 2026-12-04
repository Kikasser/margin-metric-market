import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const groups = [
  {name:"Planificación", items:[["Plan financiero anual","/#plan-anual"],["Simulador mensual","/#simulador"]]},
  {name:"Rentabilidad", items:[["Margen bruto","/calculadoras/margen"],["Punto de equilibrio","/calculadoras/punto-de-equilibrio"],["EBITDA","/calculadoras/ebitda"],["ROI","/calculadoras/roi"],["Precio de venta","/calculadoras/precio-de-venta"],["ROE y ROA","/calculadoras/rentabilidad"]]},
  {name:"Crecimiento", items:[["Coste de adquisición · CAC","/calculadoras/cac"],["Valor del cliente · LTV","/calculadoras/ltv"]]},
  {name:"Recursos", items:[["Todas las calculadoras","/#calculadoras"],["Guía de gestión","/#guia"]]},
];
export function SiteHeader() {
  return <header className="bc-header">
    <div className="bc-header-inner">
      <Link to="/" className="bc-brand" aria-label="BusinessCalc inicio">
        <svg viewBox="0 0 48 48" width="45" height="45" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="10" fill="#173c32" stroke="#be9b5f"/><path d="M11 34V15h8c4 0 6 2 6 5s-2 4-4 4c4 0 6 2 6 5s-3 5-7 5h-9zm5-15v4h4c3 0 3-4 0-4zm0 8v3h4c3 0 3-3 0-3z" fill="#e7cf90"/><path d="M29 17h9m-9 7h9m-9 7h9M35 13l3 4-3 4" fill="none" stroke="#e7cf90" strokeWidth="1.5"/></svg>
        <span>Business<span>Calc</span><small>FINANCIAL TOOLS</small></span>
      </Link>
      <nav className="bc-navigation" aria-label="Navegación principal">
        {groups.map(g=><details className="bc-nav-group" key={g.name} onToggle={e=>{if(e.currentTarget.open){document.querySelectorAll<HTMLDetailsElement>(".bc-nav-group[open]").forEach(d=>{if(d!==e.currentTarget)d.open=false;});}}}><summary>{g.name}<span className="bc-chevron"/></summary><div className="bc-nav-dropdown">{g.items.map(([name,url])=><a href={url} key={url} onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;}}>{name}</a>)}</div></details>)}
      </nav>
      <a className="bc-header-action" href="/#plan-anual">Mi plan financiero</a>
    </div>
  </header>;
}

export function SiteFooter() {
  const [openPrivacy, setOpenPrivacy] = useState<(() => void) | null>(null);

  useEffect(() => {
    const w = window as Window & {
      googlefc?: {
        callbackQueue?: Record<string, () => void>[];
        showRevocationMessage?: () => void;
      };
    };
    const cmp = (w.googlefc ??= {});
    let active = true;
    (cmp.callbackQueue ??= []).push({
      CONSENT_API_READY: () => {
        if (active && typeof cmp.showRevocationMessage === "function") {
          setOpenPrivacy(() => () => cmp.showRevocationMessage?.());
        }
      },
    });
    return () => { active = false; };
  }, []);

  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} BusinessCalc · Resultados orientativos, no constituyen
          asesoramiento financiero.
        </p>
        <div className="mt-4 flex flex-wrap gap-4">
          <a href="/aviso-legal" className="hover:underline">
            Aviso legal
          </a>
          <a href="/privacidad" className="hover:underline">
            Política de privacidad y cookies
          </a>
          {openPrivacy && (
            <button type="button" onClick={openPrivacy} className="hover:underline">
              Preferencias de privacidad
            </button>
          )}
          <a href="mailto:franvidalmartinezz@gmail.com" className="hover:underline">
            Contacto
          </a>
        </div>
      </div>
    </footer>
  );
}
