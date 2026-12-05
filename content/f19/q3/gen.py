import json, random
random.seed(190301)
def build(k, n, d, lo, hi):
    pool = random.sample(range(lo, hi), k * n)
    rows = []
    for i in range(k):
        srt = sorted(pool[i * n:(i + 1) * n])
        s = (d + i) % n
        row = [0] * n
        for j in range(n): row[(j + s) % n] = srt[j]
        rows.append(row)
    return rows
def fmt(rows): return f"{len(rows)} {len(rows[0])}\n" + '\n'.join(' '.join(map(str, r)) for r in rows)
tests = [fmt([[100, -8, 6, 12, 25], [4, 5, 1, 2, 3], [10, 30, 33, 7, 8]]),
  fmt([[9, 10, 30, 33, 7, 8], [12, 25, 26, 100, 105, 6], [1, 22, 23, 24, 34, 35], [18, 2, 3, 4, 14, 15]]),
  fmt([[1, 2, 3]]), fmt([[3, 1, 2]]), fmt([[2, 3, 1]]), fmt([[1, 2, 3], [3, 1, 2]]), fmt([[3, 1, 2], [2, 3, 1], [1, 2, 3]]), fmt([[5, 1, 2, 3, 4]]), fmt([[2, 3, 4, 5, 1]])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([3, 3, 4, 5, 6, 7, 8, 10, 20, 50, 100])
    k = random.choice([1, 1, 2, 3, 4, 5, 8, min(n, 10)])
    d = random.choice([0, 1, 2, n - 1, n, n + 1, 2 * n + 3, random.randint(0, 3 * n)])
    rows = build(k, n, d, random.choice([-1000, -10, 0, 5]), 0) if False else build(k, n, d, -2000, 2000)
    t = fmt(rows)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
