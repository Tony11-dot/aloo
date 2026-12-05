import json, random
random.seed(105801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
add(fmt([1, 3, 1], 1)); add(fmt([1, 3, 1], 3)); add(fmt([1, 6, 1, 4], 4)); add(fmt([0, 0], 1)); add(fmt([0, 1000000], 1)); add(fmt([5, 5, 5, 5], 6)); add(fmt([1, 2, 3], 2)); add(fmt([3, 2, 1], 3)); add(fmt([62, 100, 4], 2)); add(fmt([9, 10, 7, 10, 6, 1, 5, 4, 9, 8], 18))
a = [random.randint(0, 1000000) for _ in range(1000)]; add(fmt(a, 499500)); add(fmt(a, 1)); add(fmt(a, 250000)); add(fmt(list(range(1000)), 1234))
while len(tests) < 200:
    n = random.choice([2, 3, 4, random.randint(2, 10), random.randint(5, 40), random.randint(40, 200), random.randint(200, 1000) if random.random() < 0.04 else 60])
    hi = random.choice([3, 10, 100, 1000000])
    a = [random.randint(0, hi) for _ in range(n)]
    tot = n * (n - 1) // 2
    k = random.choice([1, tot, random.randint(1, tot), random.randint(1, tot), max(1, tot // 2)])
    add(fmt(a, k))

print(json.dumps(tests))
