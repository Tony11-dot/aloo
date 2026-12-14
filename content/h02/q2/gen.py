import json, random
random.seed(202102)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def ridge(kind):
    if kind == 'random': return [random.randint(0, random.choice([5, 10, 100, 1000])) for _ in range(13)]
    if kind == 'valley':
        a = [random.randint(0, 3) for _ in range(13)]; a[random.randint(0, 4)] = random.randint(4, 50); a[random.randint(8, 12)] = random.randint(4, 50); return a
    if kind == 'mono':
        a = sorted(random.randint(0, 1000) for _ in range(13)); return a if random.random() < 0.5 else a[::-1]
    if kind == 'flat': v = random.randint(0, 1000); return [v] * 13
    if kind == 'edges':
        a = [random.randint(0, 1000) for _ in range(13)]; a[0] = random.choice([0, 1000]); a[12] = random.choice([0, 1000]); return a
    return [random.choice([0, 1000]) for _ in range(13)]
def fmt(a, lines=False): return ('\n' if lines else ' ').join(map(str, a)) + '\n'
for t in ["1 2 3 4 5 6 7 6 5 4 3 2 1\n", "2 1 2 2 2 2 2 2 2 2 2 2 2\n", "2 1 1 1 3 0 0 0 0 0 4 2 0\n", "1 2 -10 1 1 1 1 1 1 1 1 1 1\n",
          "5 3 3 3 6 2000 1000 500 5 3 1 2 200\n", "0 0 0 0 0 0 0 0 0 0 0 0 0\n", "1000 0 0 0 0 0 0 0 0 0 0 0 1000\n",
          "1000 0 1000 0 1000 0 1000 0 1000 0 1000 0 1000\n", "1001 0 0 0 0 0 0 0 0 0 0 0 0\n", "0 0 0 0 0 0 0 0 0 0 0 0 -1\n"]:
    add(t)
kinds = ['random'] * 5 + ['valley'] * 4 + ['mono'] + ['flat'] + ['edges'] * 2 + ['zero_thousand'] + ['error'] * 4
while len(tests) < 200:
    k = random.choice(kinds)
    if k == 'error':
        a = ridge('random'); a[random.randrange(13)] = random.choice([-1, -10, -1000, 1001, 2000, 5000, 1000000])
        add(fmt(a, random.random() < 0.2))
    else:
        add(fmt(ridge(k), random.random() < 0.2))

print(json.dumps(tests))
