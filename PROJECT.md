# RescueGrid — Devpost draft

**Project name**  RescueGrid

**Tagline**  Four ambulances, 495 placements. In a simulated city, spending 2.4 extra seconds per call cuts the slowest zone’s average wait by 2.52 minutes.

**Track**  Optimization & Decision Science

**Built with**  JavaScript, HTML, CSS, SVG, Canvas, Python, Node.js

**Gallery**  RescueGrid-cover.png, then RescueGrid-tradeoff.png

## Project story

### Inspiration

Where should four ambulances wait between calls? Putting them in the four busiest districts sounds reasonable. In the fictional city of Port Alder, all four would end up west of the river. That leaves Fairview with a district average of 16.47 minutes. A single citywide average can hide that kind of gap.

### What it does

RescueGrid compares every way to put four ambulances at 12 posts. The map shows call demand or expected response time across 108 zones. Switch between the busiest-district baseline and an optimized plan, then select a post to see its district’s results.

The central decision is how much average speed to trade for protection of the slowest zone. The Balance option gives the city a 1% budget above the fastest possible average. Within that budget it chooses the plan with the shortest worst-zone mean.

### How it works

Each unit can be busy when a call arrives. For a given zone, the nearest available unit responds. If the independent busy probability is q, the probability of needing the second unit and finding it available is q(1−q). Extending that argument gives the complete expected time, including a 60-minute fallback if all units are busy.

The optimizer scores every placement with exact probabilities. A separate simulation draws 50,000 paired calls to check the arithmetic. A Python verifier routes over the street graph and enumerates all 16 availability states for each four-unit plan. It matched all 495 placements within 10⁻⁹ on the mean, the slowest zone’s mean and eight-minute coverage.

### The decision

Under the synthetic default conditions, choose **E, F, G and H** if the 1% budget is acceptable.

- The busiest-district baseline averages 7.27 minutes. Its slowest zone averages 19.83.
- The fastest plan averages 5.94 minutes. Its slowest zone averages 12.94.
- The balanced plan averages 5.98 minutes. Its slowest zone averages 10.41.

That last step adds only 2.4 seconds per call while reducing the slowest zone’s mean by 2.52 minutes, calculated before rounding. It still creates local losses. Southgate’s district mean goes from 3.79 minutes under the baseline to 7.62 under Balance.

### What would change the recommendation?

Change the busy probability from 15% to 13%. The cost of choosing EFGH rises to 1.10% above the fastest mean, so it misses the budget. Choose BFHI instead. Raising the probability to 14% brings EFGH back within budget.

There is also a precise switching point for the fastest plan. Each placement’s unnormalized cost is a straight line in eastern demand. Comparing all 495 lines shows that an 8.19% increase in eastern demand is enough to make EFGH as fast as BFHI at default availability.

### What the model misses

A surge can tie up several units together. Independent busy probabilities could make backup coverage look too reliable. The next experiment would compare these predictions with a queue simulation that accounts for shared surges and hospital turnaround. Port Alder and all performance figures are synthetic. The project is educational and unsuitable for live dispatch.

### How to reproduce

Open index.html in a modern browser. Press Reset, select Balance under Optimization goal and open Analysis. No installation or login is needed. REPORT.md includes a worked example. README.md explains the optional Node.js and Python checks.

### Credits and AI disclosure

OpenAI Codex proposed the modeling approach and generated the synthetic inputs, model, simulator, interface, artwork, verification scripts and draft write-up. Codex ran the automated checks, including the alternative Python calculation, probability bounds and seeded Monte Carlo comparison. Both implementations were AI-authored. The project uses standard facility location methods, breadth-first search and Tommy Ettinger’s Mulberry32 random number generator. All geography and demand are synthetic.

---

