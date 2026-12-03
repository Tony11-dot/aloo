import json, random
random.seed(70202)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a, b): return f"{len(a)} {len(b)}\n{' '.join(map(str, a))}\n{' '.join(map(str, b))}"
def srt(k, lo, hi): return sorted(random.randint(lo, hi) for _ in range(k))
for a, b in [([1, 3, 5], [2, 4, 6]), ([], [4]), ([4], []), ([2, 2], [2]), ([5, 6, 7], [1, 2, 3]), ([1, 2, 3], [7, 8, 9]), ([-3, 0, 8], [-5, 8, 9]),
             ([1], [1]), ([2], [1]), ([1], [2]), ([3, 4], [1, 2, 5]), ([1, 9], [4, 5]), ([-1000000, 1000000], [-1000000, 0, 1000000]), ([], [1, 2, 3]), ([1, 2, 3], [])]:
    add(fmt(a, b))
while len(tests) < 200:
    r = random.random()
    mx = random.choice([4, 10, 60, 300])
    m = random.randint(0, mx); n = random.randint(0, mx)
    if m + n == 0: continue
    if r < 0.15: n = 0 if m else 1
    rng = random.choice([5, 50, 1000, 1000000])
    lo = -rng if random.random() < 0.6 else 0
    a = srt(m, lo, rng)
    b = srt(n, lo, rng)
    if random.random() < 0.1:
        b = [x + rng * 2 for x in b]
    add(fmt(a, b))

print(json.dumps(tests))
