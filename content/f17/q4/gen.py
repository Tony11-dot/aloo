import json, random
random.seed(170401)
def fmt(a): return f"{len(a)} {len(a[0])}\n" + '\n'.join(' '.join(map(str, r)) for r in a)
tests = [fmt([[1, 2, 3], [4, 5, 6], [0, -1, 9]]), fmt([[2, 7, 1, 1, 1], [1, 8, 9, 11, 12], [1, 10, 1, 1, 13], [1, 20, 1, 15, 14], [1, 1, 1, 1, 1]]),
  fmt([[4, 4], [3, 5]]), fmt([[1]]), fmt([[1, 2, 3, 4]]), fmt([[4, 3, 2, 1]]), fmt([[1], [2], [3]]), fmt([[3], [2], [1]]), fmt([[5, 5], [5, 5]]),
  fmt([[1, 2], [2, 3]]), fmt([[1, 5], [2, 3]]), fmt([[1, 2, 9], [5, 3, 4], [6, 7, 8]]),
  fmt([[i + j for j in range(9)] for i in range(9)]), fmt([[i * 10 + j for j in range(10)] for i in range(10)])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10])
    m = random.choice([1, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10])
    hi = random.choice([2, 3, 5, 9, 30, 100])
    mode = random.random()
    if mode < 0.6: a = [[random.randint(-hi, hi) for _ in range(m)] for _ in range(n)]
    elif mode < 0.85: a = [[i * random.randint(1, 3) + j * random.randint(1, 3) + random.randint(0, 2) for j in range(m)] for i in range(n)]
    else:
        a = [[0] * m for _ in range(n)]
        for i in range(n):
            for j in range(m):
                a[i][j] = (a[i - 1][j] if i else 0) + (a[i][j - 1] if j else 0) + random.randint(-1, 2)
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
