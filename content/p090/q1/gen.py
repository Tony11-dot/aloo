import json, random
random.seed(90210)
tests = []
seen = set()

def add(a):
    t = f"{len(a)}\n{' '.join(map(str, a))}"
    if t not in seen:
        seen.add(t); tests.append(t)

# Crafted cases covering the tricky paths (negatives, zeros, lone max, two-negatives)
for a in [[2,3,-2,4], [-2,0,-1], [-2,-3,-4], [0,2], [-1], [3], [0,3], [2,-1,2],
          [-2,3,-4], [2,-5,-2,-4,3], [1,1,1], [0,0,0], [-1,-1,-1,-1],
          [2,2,2,2], [-2,2,-2,2], [1,0,-1,2,3,-5,-2], [0,-2,0,2,0],
          [-4], [0], [1,-1,1,-1,1], [6,-3,-10,0,2], [-2,-3,0,-2,-40]]:
    add(a)

VALS = [-2,-1,-1,0,1,1,2,2,-2]   # small magnitudes keep products in int range

def bounded(n):
    a = []
    run = 0
    for i in range(n):
        if run >= 16:                 # force a 0 before any nonzero run overflows
            a.append(0); run = 0; continue
        x = random.choice(VALS)
        a.append(x)
        run = 0 if x == 0 else run + 1
    return a

while len(tests) < 220:
    n = random.choice([1, 2, 3, random.randint(1,6), random.randint(5,30),
                        random.randint(30,200), 400 if random.random() < 0.05 else 60])
    add(bounded(max(1, n)))

print(json.dumps(tests))
