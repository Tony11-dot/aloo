import json, random
random.seed(100101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5],[0],[1,2],[2,1],[3,3,3],[1,2,3,4,5],[5,4,3,2,1],[2,4,1],[3,2,6,5,0,3],[7,1,5,3,6,4],[0,10000],[10000,0],[1,10000,0,9999],[9,1,9,1,9],[4,1,2,1,5,0,3],[2,1,2,0,1]]:
    add(arr(a))
add(arr([10000]*50)); add(arr(list(range(0, 2000)))); add(arr(list(range(2000, 0, -1))))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(5, 30), random.randint(30, 200), random.randint(200, 2000) if random.random() < 0.05 else 60])
    r = random.random()
    hi = random.choice([10, 100, 10000])
    if r < 0.35:
        a = [random.randint(0, hi) for _ in range(n)]
    elif r < 0.7:
        v = random.randint(0, hi); a = []
        for _ in range(n):
            v = min(10000, max(0, v + random.randint(-hi // 5 - 1, hi // 5 + 1))); a.append(v)
    else:
        a = sorted([random.randint(0, hi) for _ in range(n)], reverse=True)
        for _ in range(random.randint(0, 3)):
            a[random.randrange(n)] = random.randint(0, hi)
    add(arr(a))

print(json.dumps(tests))
