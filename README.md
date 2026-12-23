# Plaza de Armas de Cajamarca guide

Independent Spanish and English visitor guide at https://plazacajamarca.com/.

## Architecture and checks

Astro 7 generates static pages. The existing native `src/worker.ts` serves assets. Wrangler’s production project is `plazacajamarca`; all requests enter the Worker so HTTPS redirects also cover static assets. Known page aliases preserve queries; unknown and explicit error routes return localized nonempty 404 pages. Spanish’s canonical error asset is `/404`, avoiding the binding’s `/404.html` redirect.

The project pins Node 22.13.0 and pnpm 10.15.1. Run `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build`, `node --experimental-strip-types --test tests/*.test.mjs`, and `WRANGLER_SEND_METRICS=false pnpm exec wrangler deploy --dry-run`. Deployments are separate from these local checks.

Existing routes are `/`, `/en/`, and privacy, terms and cookies pages under each locale. Every page has topic-matching language alternates and x-default, absolute canonical metadata, and working same-origin assets. Gallery, offline support, existing Analytics banner/settings and the official forecast link remain available.

The weather section links to [SENAMHI’s Cajamarca forecast](https://www.senamhi.gob.pe/?dp=06&localidad=0011&p=pronostico-detalle). The retired `/api/weather` returns 410 and includes the official link for older clients.

The existing Analytics preference JSON contract is retained. Withdrawal disables runtime measurement before storage, verifies persistence, and reports failures without promising a saved preference or future-navigation effects. Google Fonts, Maps, external forecast and affiliate links, and hosting resources are disclosed separately.

## Visitor sources and visuals

[PromPerú](https://www.ytuqueplanes.com/destinos/cajamarca/ciudad-de-cajamarca/plaza-de-armas-cajamarca) and [MINCETUR inventory 2432](https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=2432) support the central square, octagonal stone fountain and historical context. Dated Maps ratings are attributed, without an independent aggregate rating. General free/24-hour public-square listings do not establish church, museum, event, parking or other service conditions. Baños del Inca is a separate journey from the immediate walking circuit.

The five existing photographs are retained with individual source and licence links visible in the gallery credits. See [VISUAL-CREDITS.md](VISUAL-CREDITS.md). Code licensing does not supersede the photographs’ own licences.
