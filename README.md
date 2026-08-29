# HVAC Engineering Selection Platform — V1

## What changed
The project is now structured as a platform rather than a single hard-coded calculator.

- `data/catalog.json` — catalog/product/performance data
- `engine/selection-engine.js` — engineering logic
- `index.html` — UI
- `tests/test-selection.mjs` — Golden Test Cases

## Confirmed project rules
- 1 inch = 25 mm
- If sheet width is known: maximum physical neck = sheet width − 50 mm
- Odd catalog size maps to the next-even physical neck
- Airflow shortfall tolerance = 5 CFM
- Vk project tolerance = +50 FPM maximum (never more)
- Hard constraints: airflow, application Vk + 50 FPM project tolerance, application NC, optional neck limit
- Ranking: smallest valid catalog size first; then exact/above CFM; closest CFM; lower Vk; lower NC
- Throw is displayed but not used as a reject criterion without room/throw requirements
- Pressure is displayed but not a general reject criterion

## Golden tests
- 500 CFM + Private Office -> 15x15 @ 500 CFM / 800 FPM
- 700 CFM + Private Office -> 18x18 @ 720 CFM / 800 FPM
- 600 mm sheet width -> target maximum neck = 550 mm

## Deployment
The static app can be hosted free on GitHub Pages, Cloudflare Pages, or another static host.
For local testing, opening `index.html` directly works because the current UI is a self-contained build.
