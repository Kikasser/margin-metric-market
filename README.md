# Margin Metric Market

quiero crear una web con el siguiente objetivo: 01. BusinessCalc

Portal de calculadoras empresariales: márgenes, punto de equilibrio, EBITDA, ROI, CAC, LTV, precios de venta y rentabilidad.

Monetización: publicidad B2B, afiliación de software y plantillas.Complejidad: baja.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/09d8ef72-b594-402b-8e9d-4dc49f28147c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## Decision lab (December 2026)
New decision models have English and Spanish pages, editable assumptions, worked examples and limitations. Numeric models export CSV and support printing; all calculations run locally. Optional analytics is consent-gated on the production hostname and emits allowlisted event names only. Run regression checks using `node tests/<model>.test.cjs`. Existing SEO validation tests sitemap, canonicals and resources; the model tests run on changes to public assets.

### English design parity
The English homepage and eight calculators retain their public URLs but use the
original Spanish React components and the same design stylesheet. To rebuild after
changes, update the English dictionary if new UI strings appear, then run
`node scripts/build-english-premium.mjs` and review the generated HTML and JS/CSS
assets before committing. The original Spanish source and deployment are unchanged.
Do not regenerate the legacy static English homepage/calculators with the older
`build-english-pages.py` script; it predates the premium interface.
