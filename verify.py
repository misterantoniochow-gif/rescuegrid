"""Python 3.9+, standard library only. Run from any directory.
Independently score all four-post plans via BFS and 16 fleet states.
"""
from collections import deque
from itertools import combinations, product
from pathlib import Path
import csv
import math

root = Path(__file__).resolve().parent
nodes = list(product(range(12), range(9)))
posts = dict(zip("ABCDEFGHIJKL", [(x, y) for y in (1,4,7) for x in (1,4,7,10)]))

def bfs(start):
    d = {start: 0}
    todo = deque([start])
    while todo:
        x, y = todo.popleft()
        for u,v in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
            if not (0 <= u < 12 and 0 <= v < 9):
                continue
            if {x,u} == {5,6} and y not in (1,4,7):
                continue
            if (u,v) not in d:
                d[u,v] = d[x,y]+1
                todo.append((u,v))
    assert len(d) == 108
    return d

times = {p:{z:1+1.7*n for z,n in bfs(xy).items()} for p,xy in posts.items()}
assert bfs((5,0))[6,0] == 3
assert bfs((5,1))[6,1] == 1
def weight(x,y):
    value = 4
    for h,a,b,s in [(40,4,3.5,1.55),(35,1,7,1.2),(27,9,3,1.6),(20,10,8,1)]:
        value += h*math.exp(-((x+.5-a)**2+(y+.5-b)**2)/(2*s*s))
    return round(value)

weights = {z:weight(*z) for z in nodes}
with (root/'zones.csv').open() as f:
    raw = list(csv.DictReader(f))
assert len(raw)==108
assert weights == {(int(float(z['x'])),int(float(z['y']))):int(z['weight']) for z in raw}
total = sum(weights.values())
states = []
for bits in product((0,1), repeat=4):
    n = sum(bits)
    states.append(([j for j,v in enumerate(bits) if v], .85**n*.15**(4-n)))
assert math.isclose(sum(p for _,p in states),1)

def calculate(plan):
    mean = coverage = worst = 0
    for z in nodes:
        travel = [times[s][z] for s in plan]
        expected = 0
        for available,prob in states:
            t = min((travel[j] for j in available),default=60)
            expected += prob*t
            if t <= 8:
                coverage += prob*weights[z]/total
        mean += expected*weights[z]/total
        worst = max(worst,expected)
    return mean,coverage,worst

with (root/'placements.csv').open() as f:
    saved = {row['sites']:tuple(float(row[k]) for k in ['mean_min','coverage','worst_min']) for row in csv.DictReader(f)}
expected = {''.join(p):calculate(p) for p in combinations(posts,4)}
assert saved.keys()==expected.keys() and len(saved)==495
error = max(abs(a-b) for p in saved for a,b in zip(saved[p],expected[p]))
assert error < 1e-9
fastest = min(expected,key=lambda k:expected[k][0])
def fair_key(k):
    mean,_,worst = expected[k]
    return round(worst,9),mean,k
fair = min(expected,key=fair_key)
eligible = [p for p in expected if expected[p][0] <= expected[fastest][0]*1.01]
balanced = min(eligible,key=fair_key)
assert (fastest,balanced,fair,len(eligible)) == ('BFHI','EFGH','BCIL',5)
print('PASS: 108 zones, 495 plans, 16 availability states. Max absolute error',error)
print('Minimum mean',fastest,'| Balance',balanced,'| Minimum worst',fair)
