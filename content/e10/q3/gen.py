import json, random
random.seed(10303)
V = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"

def with_count(n, value, count, others):
    a = [value] * count + [random.choice(others) for _ in range(n - count)]
    random.shuffle(a)
    return a

tests = [fmt([3, 1, 3, 3, 2]), fmt([1, 2, 1, 2]), fmt([7]), fmt([0]), fmt([V]), fmt([1, 2]), fmt([2, 2]), fmt([1, 1, 2]),
         fmt([1, 2, 2]), fmt([1, 2, 3]), fmt([0, 0, 0, 1, 1]), fmt([1, 1, 0, 0, 0]), fmt([5, 5, 5, 1, 2, 3]),
         fmt([5, 1, 5, 2, 5, 3]), fmt([1, 2, 3, 4, 5]), fmt([4, 4, 1, 2, 3]), fmt([1, 2, 3, 4, 4]), fmt([V, V, 0]),
         fmt([2, 2, 1, 1, 1, 2, 2]), fmt([1, 2, 1, 2, 1, 2, 3]), fmt([9] * 1000 + [8] * 1000), fmt([9] * 1001 + [8] * 999),
         fmt([8] * 999 + [9] * 1001), fmt([V] * 600), fmt(list(range(2000))), fmt([6, 6, 6, 6, 1, 2, 3, 4, 5]),
         fmt([1, 2, 3, 4, 6, 6, 6, 6, 6])]
while len(tests) < 205:
    r = random.random()
    n = random.choice([random.randint(1, 9), random.randint(2, 40), random.randint(10, 200)])
    if random.random() < 0.02:
        n = random.randint(800, 1200)
    value = random.choice([random.randint(1, 20), random.randint(1, V), V, 0 if random.random() < 0.15 else 1])
    others = [random.randint(0, V) for _ in range(random.randint(1, 5))] if random.random() < 0.5 else list(range(0, 30))
    others = [x for x in others if x != value] or [value + 1]
    if r < 0.35:      # a tight majority: exactly floor(n/2) + 1 copies
        a = with_count(n, value, n // 2 + 1, others)
    elif r < 0.55:    # just not enough: exactly n/2 (or floor(n/2)) copies
        a = with_count(n, value, n // 2, others)
    elif r < 0.70:    # a clear majority
        a = with_count(n, value, random.randint(n // 2 + 1, n), others)
    elif r < 0.80:    # majority packed at one end (the voting candidate changes a lot)
        c = n // 2 + 1
        a = [random.choice(others) for _ in range(n - c)]
        a = a + [value] * c if random.random() < 0.5 else [value] * c + a
    else:             # random values, usually no majority
        a = [random.choice(others + [value]) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
