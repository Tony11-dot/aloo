import json, random
random.seed(102501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[1],[10000],[0,0],[2,1,5,6,2,3],[3,3,3,3],[2,4],[4,2],[1,2,3,4,5],[5,4,3,2,1],[2,1,2],[0,9],[9,0,9],[6,2,5,4,5,1,6],[1,1],[2,0,2],[1,3,1,3,1],[5,5,1,5,5],[4,4,4,1,4,4]]:
    add(arr(a))
add(arr([10000] * 1000)); add(arr(list(range(1, 1001)))); add(arr(list(range(1000, 0, -1)))); add(arr([10000, 1] * 500)); add(arr([0] * 1000))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([2, 5, 10, 100, 10000])
    r = random.random()
    if r < 0.6: a = [random.randint(0, hi) for _ in range(n)]
    elif r < 0.8:
        a = [random.randint(max(0, hi // 2), hi) for _ in range(n)]
    else:
        a = []; v = random.randint(0, hi)
        for _ in range(n):
            v = max(0, min(hi, v + random.randint(-hi // 4 - 1, hi // 4 + 1))); a.append(v)
    add(arr(a))

print(json.dumps(tests))
