# RescueGrid

[**Launch RescueGrid**](https://misterantoniochow-gif.github.io/rescuegrid/) · [Mathematical report](REPORT.md) · [Project story](PROJECT.md) · [Demo walkthrough](DEMO.md)

**Track — Optimization & Decision Science**

Where should Port Alder locate four standby ambulances for one shift? With a 1% budget on average response time, choose **E, F, G and H**. In this synthetic city, those posts buy a 2.52-minute reduction in the slowest zone's expected wait for 2.4 extra seconds per call compared with the fastest plan.

![Placement comparison showing average response and worst-zone times](RescueGrid-tradeoff.png)

## Reproduce in under a minute

1. Open **index.html** in a current browser with JavaScript enabled. No install, server, account, API key or network connection is needed. The downloaded HTML works on its own.
2. Press Reset on Planner. With 4 units, 1.20× traffic, 15% busy probability, 1.00× eastern demand and Lowest average time, expect BFHI and 5.94 minutes. Toggle Baseline to see BEFI and 7.27 minutes.
3. Return to Optimized. Select **Balance · 1% mean limit**. Expect EFGH, 5.98 minutes on average, 84.6% within eight minutes and 10.41 minutes in the slowest zone. Switch Call demand to Response time and select individual sites for their district means.
4. Open Analysis to see all objectives, switch points, district comparisons, sensitivity, simulation and rankings. Press Export CSV for every placement under the current controls. Method includes equations and zone export.
5. A falsifiable prediction to try on Planner with Balance selected is that changing only busy probability from 15% to 13% switches EFGH to BFHI. At 14% the balance rule selects EFGH again.

## Package contents

- **REPORT.md** explains the result, assumptions, sensitivity and checks.
- **index.html** bundles the full working project. Use this file to run the demo.
- **template.html**, **model.js** and **app.js** are editable sources. To regenerate index.html after changes, run `python3 build.py` in this directory.
- **zones.csv** contains the original synthetic weights. **placements.csv** contains all default four-unit scores in mean order. The app regenerates both from formulas at runtime.
- **test.js** checks the JavaScript engine and compares it with both snapshots. **verify.py** recomputes the default scenario with a different algorithm. Neither script requires any third-party packages.

## Optional command-line verification

From the extracted RescueGrid directory, run the following with Node.js 24 and Python 3.9 or later. Tested with Node.js 24.24.0 and Python 3.9.6.

```sh
node test.js
python3 verify.py
```

Both scripts print PASS if their assertions hold. For intentional input changes, `node test.js --write` regenerates the two CSV files. Adapt regression expectations and the separate Python model if changing the assumptions. The Monte Carlo check uses 50,000 paired calls and seed 20261226. The optimizer itself uses no randomness.

## Scope and attribution

This is a fictional educational model. Do not use it for operational decisions. All geography, inputs and artwork were generated for the project. There are no patient records, live feeds, third-party maps or empirical performance claims. The baseline is hypothetical. See REPORT.md for methodology and OpenAI Codex disclosure.
