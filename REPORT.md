# RescueGrid | The cost of a shorter worst-case wait

## Decision

A fictional city has 12 existing standby posts and four ambulances. Which posts should it use for one shift? Assume a planner is willing to spend up to 1% above the lowest possible average to reduce the longest expected wait in any zone. **Choose E, F, G and H** under the default inputs. The 1% limit makes that preference explicit. It is an illustrative policy choice.

| Rule | Sites | Mean minutes | Within 8 min | Highest zone mean, min |
|---|---|---:|---:|---:|
| Busiest districts | BEFI | 7.274 | 66.37% | 19.833 |
| Lowest average | BFHI | 5.938 | 84.55% | 12.938 |
| Balance | EFGH | 5.978 | 84.63% | 10.415 |
| Lowest worst zone | BCIL | 6.385 | 82.52% | 10.332 |

Moving from BFHI to EFGH adds 0.03958 minutes per call (2.37 seconds) and reduces the worst-zone mean by 2.52369 minutes. Moving further to BCIL costs another 24.4 seconds per call to save about 5.0 seconds in the worst-zone measure. Those comparisons use unrounded scores. The three optimized plans trace the nondominated mean versus worst-zone trade-off at default settings. Check this by scanning placements.csv in ascending mean order and keeping each new strictly smaller worst-zone value, ignoring numerical differences below 10⁻⁹.

**Who loses?** Compared with the busiest-district baseline, EFGH raises six of twelve district means. Southgate rises from 3.79 to 7.62 minutes, while Belmont falls from 12.51 to 3.95. The geographic objective protects the slowest zone but cannot promise every district an improvement. No demographic attributes enter the model.

## Construction

Port Alder is a 12 by 9 grid of call zones, indexed at half-integer centers from (0.5, 0.5) in the northwest. A district covers a 3 by 3 block. Sites A through L follow row order at the centers of those districts. Each horizontal or vertical link measures 0.85 km. For zones on the same bank, the shortest route uses |Δx| + |Δy| links. Across x = 6, travel must use a bridge row b in {1.5, 4.5, 7.5}. Use |Δx| + min_b (|y₁−b| + |y₂−b|). This is a lower bound because each crossing must reach a bridge, and a path attaining it exists. Each site lies on a bridge row, so the river adds no detour for these candidate origins. The displayed street detail is schematic.

Synthetic call weights create a dense central district, a southwestern cluster and two smaller eastern peaks. Define G(a,b,s) = exp(−((x−a)² + (y−b)²)/(2s²)). Round 4 + 40G(4,3.5,1.55) + 35G(1,7,1.2) + 27G(9,3,1.6) + 20G(10,8,1) to the nearest integer. The eastern demand multiplier xₑ scales weights east of the river. Divide by total adjusted weight to obtain probabilities wᵢ. Changing this slider redistributes a fixed call probability. It does not model an increased arrival rate.

## The optimization

Choose a subset S of k distinct posts. Sites have equal cost. All units start at their assigned posts when available. Assume one minute to mobilize and 36 km/h before multiplying travel duration by m. Each unit is independently busy with probability q at the instant of a call. If all units are busy, model an external response at 60 minutes.

Order the k posts for zone i from closest to farthest. Let dᵢⱼ count links to the jth post. Then

    tᵢⱼ = 1 + (60/36) × 0.85 × m × dᵢⱼ minutes
    pⱼ = (1−q) q^(j−1) for j = 1,…,k
    Eᵢ(S) = Σⱼ pⱼ tᵢⱼ + 60 q^k
    M(S) = Σᵢ wᵢ Eᵢ(S)
    Z(S) = maxᵢ Eᵢ(S)
    C(S) = Σᵢ wᵢ Σⱼ pⱼ 1[tᵢⱼ ≤ 8]

The first j−1 units must be busy and the next free. The geometric sum of the dispatch probabilities is 1−q^k. The remaining mass is the all-busy event. Its time exceeds the illustrative eight-minute threshold. Coverage C counts individual responses within the threshold, which differs from testing whether a zone mean is below eight. Z is a maximum of means, distinct from the maximum individual wait.

The baseline chooses the k highest-weight districts, breaking ties alphabetically. Solve the probabilistic p-median by minimizing M, and the probabilistic p-center by minimizing Z. For balance, compute M* = min M and minimize Z over M ≤ 1.01 M*. Break objective ties by the other objective then site letters at numerical precision. With four posts, 12 choose 4 = 495. Every feasible plan is evaluated. Exactly five have M ≤ 5.997786 minutes. EFGH wins on Z among these five. The optimality claim applies to this finite model only.

**Hand calculation.** At F under EFGH, distances in links are 0, 3, 3 and 6. Default travel per link is 1.7 minutes. With q = 0.15, the mean is 0.85(1) + 0.1275(6.1) + 0.019125(6.1) + 0.00286875(11.2) + 0.00050625(60) = 1.8069175 minutes. The within-eight probability is 1−0.15³ = 99.6625%. The district average also includes eight surrounding zones.

## What changes the decision?

| One change from defaults | Balance sites | Mean, min | Highest zone mean, min | Within 8 min |
|---|---|---:|---:|---:|
| None | EFGH | 5.98 | 10.41 | 84.6% |
| Busy probability 13% | BFHI | 5.81 | 12.92 | 85.8% |
| Busy probability 14% | EFGH | 5.93 | 10.34 | 85.1% |
| Busy probability 35% | EFGH | 7.81 | 12.66 | 72.4% |
| East demand 0.95× | BFHI | 5.91 | 12.94 | 84.7% |
| East demand 1.50× | EFGH | 6.01 | 10.41 | 84.3% |
| Traffic 1.80× | EFGH | 8.45 | 15.11 | 43.6% |
| Five units | BFGHI | 5.33 | 10.39 | 89.0% |

At 13% busy, EFGH costs 1.104% more than the fastest plan, missing the budget. At 14% its premium falls to 0.883%. At default availability, reducing the 1% allowance below 0.66652% excludes EFGH. This recommendation is sensitive to the policy budget and busy probability. A planner should estimate availability before choosing a post pattern.

**An exact demand threshold.** For fixed k, q and m, let W and E sum unscaled weights times Eᵢ(S) on the western and eastern banks. Then M(S) = (W + xₑ E)/(D_w + xₑ D_e), where D denotes raw demand on each bank. The denominator is positive and common. A plan is fastest where its numerator line is no higher than every competing line. Intersecting these linear inequalities gives BFHI from 0.5 to 1.08189, EFGH to 1.97544, then CEGL to 2. Adjacent plans tie at each crossing. These boundaries concern the fastest objective, separate from the 1% policy. Analysis recomputes them across the full slider range.

**Traffic.** For fixed k and q, each zone mean is a common intercept (1−q^k) + 60q^k plus a nonnegative slope times m. Uniform traffic thus preserves the fastest and minimax rankings. The relative budget can change eligibility. At 1.20×, four links take 7.8 minutes including mobilization. At 1.80×, even three links take 8.65 minutes. This explains the sharp drop in coverage despite unchanged balanced sites.

## Verification and limits

The independent Python implementation builds the street graph and uses breadth-first search. It enumerates all 16 availability states per zone per placement and compares three metrics with the JavaScript snapshots. All 495 default plans agreed within 10⁻⁹. Additional JavaScript checks cover k = 2 through 6, q = 0 and q = 1 limits, probability bounds, demand intervals, objective ordering and deterministic simulation.

The paired Monte Carlo check draws 50,000 synthetic call zones and 12 independent availability indicators per call, sharing draws across policies. With seed 20261226, EFGH averages 5.964 minutes versus 7.262 for BEFI. The simulated saving is 1.299 minutes. The approximate 95% interval, mean paired saving ± 1.96 sample standard errors, is [1.256, 1.342] minutes. It contains the analytical saving of 1.296 minutes. This tests consistency under the assumptions. It gives no confidence interval for a real city.

A common busy rate ignores shared surges, queues and location-dependent workloads. A fixed fallback time and uniform traffic suppress variation. No hospital turnaround, relocation cost, time-dependent congestion or dispatch priority is modeled. A correlated surge can make multiple nearby units unavailable together. Before any practical use, a separate study would need authorized local data, empirical travel times, calibration by shift and out-of-sample testing. No clinical outcome is inferred.

## Methods and credits

All city geometry and call weights are original synthetic inputs. No external datasets, map tiles, public safety standards or patient information were used. Methods are the p-median and p-center objectives with independent availability, a geometric series, exhaustive search, breadth-first search and paired Monte Carlo sampling. The seeded uniform generator implements Tommy Ettinger's Mulberry32 algorithm. The student challenge and rubric are on [Devpost](https://gil-math-modeling.devpost.com/).

OpenAI Codex proposed the scenario and trade-off, generated the synthetic inputs, wrote the optimizer, simulation, interface, artwork, verification scripts and draft explanations, and ran the automated checks. The verifier uses a different computational method but was also AI-authored. These checks establish computational consistency only. No independent human or field validation is claimed.
