import json, random
random.seed(100201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[7],[1,1],[-5,-5,-5],[1,2,1],[2,1,1],[1,1,2],[3,3,4,4,3],[4,1,4,4,2,4,1],[-3,-3,8,-3,8],[1,2,3,3,3],[3,3,3,1,2],[1000,-1000,1000],[-1000,-1000,1000,1000,-1000],[0,0,1,1,1],[5,6,5,6,5,6,5]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 9), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    m = random.randint(-1000, 1000)
    need = n // 2 + 1
    cnt = need + (random.randint(0, n - need) if random.random() < 0.5 else 0)
    k = random.choice([2, 3, 5, 50, 2001])
    others = [random.choice([x for x in random.sample(range(-1000, 1001), min(k, 40)) if x != m] or [m + 1 if m < 1000 else m - 1]) for _ in range(n - cnt)]
    a = [m] * cnt + others
    r = random.random()
    if r < 0.6: random.shuffle(a)
    elif r < 0.8: a = others + [m] * cnt
    # else: majority first
    add(arr(a))

print(json.dumps(tests))
