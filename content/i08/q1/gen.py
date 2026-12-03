import json, random
random.seed(70801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a, b): return f"{len(a)}\n{' '.join(map(str, a))}\n{len(b)}\n{' '.join(map(str, b))}"
def srt(k, lo, hi): return sorted(random.randint(lo, hi) for _ in range(k))
for a, b in [([1, 3, 8], [4, 6]), ([1, 2], [3, 4]), ([-5], [5]), ([1], [1]), ([1], [2]), ([2], [1]), ([1, 1, 1], [1, 1]), ([1, 2, 3], [4, 5, 6]), ([4, 5, 6], [1, 2, 3]),
             ([1], [2, 3, 4]), ([5], [1, 2, 3, 4]), ([2, 2, 2, 2], [2]), ([-1000000], [1000000]), ([1000000], [1000000]), ([-1000000, -1000000], [-1000000]), ([1, 3], [2, 4, 6, 8]),
             ([10, 20, 30, 40], [15]), ([0], [0, 0, 0, 0]), ([1, 5, 9], [2, 3, 4, 10]), ([-3, -2], [-1, 0, 1])]:
    add(fmt(a, b))
add(fmt(list(range(0, 1500)), list(range(1500, 3000)))); add(fmt(list(range(1500, 3000)), list(range(0, 1500))))
while len(tests) < 200:
    mx = random.choice([3, 8, 30, 150, 300]) if random.random() > 0.04 else 1500
    n = random.randint(1, mx)
    m = random.randint(1, mx) if random.random() < 0.7 else random.randint(1, 5)
    rng = random.choice([3, 20, 1000, 1000000])
    r = random.random()
    a = srt(n, -rng, rng)
    b = srt(m, -rng, rng)
    if r < 0.15:
        b = [x + 2 * rng + 1 for x in b]
        b = [min(1000000, x) for x in b]
    elif r < 0.25:
        a = [min(1000000, x + 2 * rng + 1) for x in a]
    add(fmt(a, b))

print(json.dumps(tests))
