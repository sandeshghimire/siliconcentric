# SiliconCentric

Marketing site for **SiliconCentric** — three products, one connected stack:

- **Polaris** — independent Verification & Validation on the bench.
- **Orion** — hardware-in-the-loop fault injection and stimulus.
- **Vela** — field datalogger with 11 onboard sensors and native Polaris records integration.

A static [Next.js 16](https://nextjs.org) App Router site (`output: 'export'`).
Every page is a scroll-snap slide sequence whose content is driven by the YAML
files in `public/yaml/` (read at build time).

## Commands

| Action | Command |
| --- | --- |
| Dev server | `npm run dev` (`make run`) |
| Production build → static export to `out/` | `npm run build` (`make build`) |
| Lint | `npm run lint` (`make lint`) |
| Clean artifacts | `make clean` |

`make build && make lint` is the canonical validation gate. There is no test
script — the build (with its TypeScript check) is the primary correctness check.

## Content

Site copy lives in `public/yaml/<slug>.yaml` (`siliconcentric`, `polaris`,
`orion`, `vela`). Each file is a `title` plus an ordered list of `sections`
(`name` → slide heading, `description` → subtitle, `bullets`). Section order maps
1:1 onto the scroll slides. Edit the YAML and rebuild to update the site.
