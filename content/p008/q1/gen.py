import json, random
random.seed(100801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[1],[100],[1,1],[2,1],[1,2],[1,4,2,3],[5,1,2,3,4],[1,2,3,4,5],[5,4,3,2,1],[3,3,3],[2,1,2,1],[1,100,1,100],[100,1],[2,2,1,1,3,3],[1,2,1,2,1],[4,3,3,4]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    hi = random.choice([2, 3, 10, 100])
    r = random.random()
    if r < 0.5:
        a = [random.randint(1, hi) for _ in range(n)]
    else:
        a = sorted(random.randint(1, hi) for _ in range(n))
        for _ in range(random.randint(0, max(1, n // 5))):
            i, j = random.randrange(n), random.randrange(n)
            a[i], a[j] = a[j], a[i]
    add(arr(a))

print(json.dumps(tests))
