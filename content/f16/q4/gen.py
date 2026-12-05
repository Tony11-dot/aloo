import json, random
random.seed(160401)
def fmt(a, t): return f"{len(a)}\n{' '.join(map(str, a))}\n{t}"
tests = [fmt([2, 3, 7, 5], 7), fmt([1, 2, 3, 4], 4), fmt([3, 4, 7, 6], 10), fmt([5], 5), fmt([5], 10), fmt([5], 4), fmt([1], 1), fmt([1, 1], 1), fmt([1, 1, 1], 2),
  fmt([1, 1, 1, 1, 1, 1], 3), fmt([2, 2, 2], 4), fmt([3, 3, 3, 3], 6), fmt([1, 2, 3], 3), fmt([1, 2, 3], 6), fmt([4, 4, 4], 8), fmt([2, 3], 6), fmt([2, 3], 5),
  fmt([1, 2, 3, 4, 5, 6], 7), fmt([6, 6, 6, 6, 6, 6, 6, 6], 12), fmt([1, 2, 4, 8], 8), fmt([1, 2, 4, 8], 9), fmt([7, 7], 14), fmt([7, 9], 16), fmt([10, 1, 1], 10)]
tests = list(dict.fromkeys(tests))
def solve(a, t):
    n = len(a); used = [0] * n
    def build(start, sm, groups, first):
        if sm == t:
            if all(used): return groups + 1
            return build(first, 0, groups + 1, first)
        best = -1
        for i in range(start, n):
            if used[i] == 2 or sm + a[i] > t: continue
            used[i] += 1
            r = build(i, sm + a[i], groups, i if sm == 0 else first)
            used[i] -= 1
            if r != -1 and (best == -1 or r < best): best = r
        return best
    return build(0, 0, 0, 0)
neg = sum(1 for x in tests if False)
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 6, 7])
    hi = random.choice([3, 4, 6, 9, 12])
    a = [random.randint(1, hi) for _ in range(n)]
    t = random.choice([max(a), random.randint(1, 2 * hi), random.randint(max(2, hi // 2), hi + 3), sum(a) // 2 or 1, sum(a) // random.choice([1, 2, 3]) or 1])
    if n == 7 and (hi > 6 or t < 4): continue
    if solve(a, t) == -1 and neg >= 40: continue
    if solve(a, t) == -1: neg += 1
    s = fmt(a, t)
    if s not in tests: tests.append(s)
print(json.dumps(tests))
