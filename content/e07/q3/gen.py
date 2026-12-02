import json, random
random.seed(7303)
M = 1_000_000
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"

def mountain(n, p, lo=-M, hi=M):
    """A random strict mountain of length n with its peak at index p (0 < p < n-1)."""
    top = random.randint(lo + n, hi)
    up = sorted(random.sample(range(lo, top), p)) + [top]
    down = sorted(random.sample(range(lo, top), n - 1 - p), reverse=True)
    return up + down

tests = [fmt([1, 4, 7, 3, 2]), fmt([1, 4, 4, 2]), fmt([1, 2, 3]), fmt([5, 2]), fmt([3, 1, 2]), fmt([7]), fmt([-5]),
         fmt([1, 2]), fmt([2, 1]), fmt([1, 1]), fmt([1, 3, 2]), fmt([3, 2, 1]), fmt([2, 2, 2]), fmt([1, 2, 1]),
         fmt([0, -1, -2]), fmt([-3, -1, -2]), fmt([1, 5, 5, 2]), fmt([1, 2, 2, 3, 1]), fmt([1, 3, 2, 2, 1]),
         fmt([1, 3, 2, 2]), fmt([1, 1, 3, 2]), fmt([1, 3, 1, 3, 1]), fmt([3, 1, 3]), fmt([1, 2, 3, 2, 1, 2]),
         fmt([-M, M, -M]), fmt([M, -M, M]), fmt([-M, 0, M, 0, -M]), fmt(list(range(1000))), fmt(list(range(1000, 0, -1))),
         fmt(list(range(999)) + [0]), fmt([0] + list(range(999, 0, -1))), fmt(list(range(500)) + list(range(500, 0, -1))),
         fmt(list(range(500)) + list(range(499, -1, -1))), fmt([1, 2, 3, 4, 3, 2, 1, 1]), fmt([1, 1, 2, 3, 4, 3, 2, 1])]
while len(tests) < 205:
    r = random.random()
    n = random.choice([random.randint(3, 8), random.randint(3, 12), random.randint(3, 40), random.randint(3, 150)])
    if random.random() < 0.04:
        n = random.randint(500, 1000)
    p = random.choice([1, n - 2, random.randint(1, n - 2), random.randint(1, n - 2)])
    small = random.random() < 0.4
    a = mountain(n, p, -50, 50) if small and n < 60 else mountain(n, p)
    if r < 0.50:
        pass                                   # a genuine mountain
    elif r < 0.63:                             # copy a neighbour: creates a plateau somewhere
        i = random.randint(1, n - 1)
        a[i] = a[i - 1]
    elif r < 0.72:                             # flatten exactly at the peak
        if random.random() < 0.5:
            a[p + 1] = a[p]
        else:
            a[p - 1] = a[p]
    elif r < 0.81:                             # cut off one side: only up or only down
        a = a[:p + 1] if random.random() < 0.5 else a[p:]
    elif r < 0.90:                             # a second peak / a valley
        i = random.randint(0, n - 1)
        a[i] = random.randint(-M, M)
    else:                                      # swap two elements
        i, j = random.randrange(n), random.randrange(n)
        a[i], a[j] = a[j], a[i]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
