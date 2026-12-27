# soc2-readiness-budget-cli

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)
![Network: Offline](https://img.shields.io/badge/network-offline%20local-black.svg)

Zero-dependency Node.js (ESM) CLI budgeting **SOC 2 Type I / Type II** readiness across **18 Trust Services controls**, comparing **DIY + Evidence Pack** against **Automated GRC SaaS** over Year 1 and Year 2 TCO strictly offline. Planning estimate only — not a formal CPA audit quote.

- **Interactive Browser Tool (`$0.00 USD`):** [SaaS SOC 2 Readiness Budget & 18-Control Checklist](https://tools.universomaoai.com/tools/saas-soc2-readiness-budget/)

## Quickstart

```bash
git clone https://github.com/maicolortz/soc2-readiness-budget-cli.git
cd soc2-readiness-budget-cli
node --test

# Run synthetic 28-person AWS SaaS Type II benchmark
node bin/cli.mjs --demo

# JSON report output
node bin/cli.mjs --demo --json

# Run seed multi-cloud Type I fixture
node bin/cli.mjs --in examples/seed-type1.json
```

## Worked Output (`node bin/cli.mjs --demo`)

| Metric | Value | Notes |
| :--- | ---: | :--- |
| Audit scope | `Type II` · `28` staff | AWS cloud + Availability criterion |
| Control readiness | `6/18` ready (`33.3%`) | 5 in progress, 7 not started |
| Year 1 prep hours | `153h` DIY vs `95h` GRC SaaS | Internal engineering preparation |
| Year 1 total cost | `$83,576 USD` DIY+Pack vs `$93,657 USD` SaaS | Includes CPA fee, pentest & labor |
| Year 2 total cost | `$68,780 USD` DIY+Pack vs `$83,270 USD` SaaS | Ongoing renewal & maintenance |
| 2-Year total TCO | `$152,356 USD` vs `$176,927 USD` | Delta `$24,571 USD` (lower: `DIY + Evidence Pack`) |

## Browser Tool & Offline Pack (Explicit USD)

| Edition | Pricing (One-Time USD) | Included Capabilities |
| :--- | :--- | :--- |
| **MIT Open-Source CLI (`this repo`)** | `$0.00 USD` | Offline 18-control SOC 2 Year 1 / Year 2 TCO CLI |
| **Local Browser Tool** | `$0.00 USD` | Interactive browser SOC 2 budget & checklist with CSV export |
| **SOC 2 Readiness Evidence Pack** | `$89.00 USD` | Standalone offline HTML planner, 18-control tracker & audit worksheets |

- Open the browser tool or review the Evidence Pack: [https://tools.universomaoai.com/tools/saas-soc2-readiness-budget/](https://tools.universomaoai.com/tools/saas-soc2-readiness-budget/)

## License

MIT License. See [LICENSE](./LICENSE).
