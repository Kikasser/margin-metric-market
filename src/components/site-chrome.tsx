import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
        <Link to="/" className="font-display text-2xl">
          Business<span className="text-primary">Calc</span>
        </Link>
        <nav aria-label="Navegación principal" className="flex flex-wrap justify-end gap-3 text-sm">
          <a className="hover:underline" href="/#plan-anual">
            Plan anual
          </a>
          <a className="hover:underline" href="/#simulador">
            Simulador
          </a>
          <a className="hover:underline" href="/#calculadoras">
            Calculadoras
          </a>
          <a className="hover:underline" href="/#guia">
            Guía
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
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
          <a href="mailto:franvidalmartinezz@gmail.com" className="hover:underline">
            Contacto
          </a>
        </div>
      </div>
    </footer>
  );
}
