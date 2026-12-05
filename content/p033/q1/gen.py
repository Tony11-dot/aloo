import json, random
random.seed(103301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[-1000],[1000],[0,1],[0,2],[1,2,3],[1,3,5],[-1,0,1],[-1000,1000],[0,1,2,4,5,7],[3,4,6,7,9,10,12]]:
    add(arr(a))
add(arr(list(range(-1000, 1001))[:1000])); add(arr(list(range(-1000, 1001, 2))[:1000]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300)])
    n = min(n, 1000)
    p = random.choice([0.1, 0.3, 0.5, 0.8, 0.95])
    pool = list(range(-1000, 1001))
    if random.random() < 0.5:
        a = sorted(random.sample(pool, min(n, len(pool))))
    else:
        v = random.randint(-1000, 1000 - 2 * n); a = []
        for _ in range(n):
            a.append(v); v += 1 if random.random() < p else random.randint(2, 4)
        a = [x for x in a if x <= 1000]
    add(arr(a))

print(json.dumps(tests))
