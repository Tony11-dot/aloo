import json, random
random.seed(105701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5],[1,2],[2,1],[1,1],[1,0,2],[1,2,2],[1,2,3,4,5],[5,4,3,2,1],[1,3,2,2,1],[1,2,87,87,87,2,1],[0,0,0,0],[1,3,4,5,2],[3,2,1,2,3],[10000,0,10000],[0,10000,0]]:
    add(arr(a))
add(arr(list(range(2000)))); add(arr(list(range(2000, 0, -1)))); add(arr([7] * 2000)); add(arr(list(range(1000)) + list(range(1000, 0, -1))))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    hi = random.choice([2, 5, 20, 10000])
    r = random.random()
    if r < 0.5: a = [random.randint(0, hi) for _ in range(n)]
    else:
        a = []; v = random.randint(0, hi)
        for _ in range(n):
            v = min(10000, max(0, v + random.randint(-2, 2))); a.append(v)
    add(arr(a))

print(json.dumps(tests))
