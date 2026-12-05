import json, random
random.seed(170301)
def fmt(a): return f"{len(a)} {len(a[0])}\n" + '\n'.join(' '.join(map(str, r)) for r in a)
def mat(n, m, lo, step):
    a = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            base = lo if i == 0 and j == 0 else max(a[i - 1][j] if i else -10 ** 9, a[i][j - 1] if j else -10 ** 9)
            a[i][j] = base + (random.randint(0, step) if (i or j) else 0)
    return a
tests = [fmt([[-7, -3, -1, 3, 5], [-3, -2, 2, 4, 6], [-1, 1, 3, 5, 8], [3, 4, 7, 8, 9]]),
  fmt([[-9, -8, -8, -8, -3], [-7, -7, -2, 4, 6], [-7, -6, 5, 6, 6], [-5, -1, 6, 7, 8]]),
  fmt([[1, 2], [3, 4]]), fmt([[-1, -1], [-1, -1]]), fmt([[0, 0], [0, 0]]), fmt([[-2, -1], [-1, 0]]), fmt([[-5, 3], [2, 9]]), fmt([[-1, 5], [0, 6]]),
  fmt([[-3, -2, -1], [-2, -1, 0], [-1, 0, 1]]), fmt([[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]]), fmt([[-4, 1, 2], [-3, 2, 3], [-2, 3, 4], [-1, 4, 5]])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 2, 3, 4, 5, 6, 8, 12, 20, 40])
    m = random.choice([2, 2, 3, 4, 5, 6, 8, 12, 20, 40])
    lo = random.choice([-3, -10, -50, -200, -400, -3, -10, -50, 0, 5])
    step = random.choice([0, 1, 2, 5, 40])
    a = mat(n, m, lo, step)
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
