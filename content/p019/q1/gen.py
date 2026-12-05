import json, random
random.seed(101901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[50],[30,100],[100,30],[60,60,60,61],[61,60,60,60],[73,74,75,71,69,72,76,73],[30,40,50,60],[60,50,40,30],[70,70],[30,30,30],[50,60,50,60,50,60],[90,80,70,100],[65,64,63,62,61,65,66],[100,100,100,99]]:
    add(arr(a))
add(arr(list(range(30, 101)) * 14)); add(arr(list(range(100, 29, -1)) * 14)); add(arr([70] * 1000))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    lo = random.randint(30, 95); hi = random.randint(lo, 100)
    r = random.random()
    if r < 0.6: a = [random.randint(lo, hi) for _ in range(n)]
    else:
        v = random.randint(lo, hi); a = []
        for _ in range(n):
            v = max(30, min(100, v + random.randint(-3, 3))); a.append(v)
    add(arr(a))

print(json.dumps(tests))
