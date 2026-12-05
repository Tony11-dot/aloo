import json, random
random.seed(260401)
N = 6
def fmt(D, red, k): return '\n'.join(' '.join(map(str, r)) for r in D) + '\n' + ' '.join(map(str, red)) + '\n' + str(k)
paper = [[0, 1, 2, 3, 4, 5], [1, 0, 1, 2, 6, 3], [3, 1, 0, 1, 2, 7], [2, -1, 1, 0, 1, 2], [5, 2, 3, 1, 0, 1], [4, 6, 2, -1, 2, 0]]
red = [0, 1, 1, 0, 1, 0]
tests = [fmt(paper, red, 1), fmt(paper, red, 0), fmt(paper, red, 2), fmt(paper, red, 3), fmt(paper, [0] * 6, 0), fmt(paper, [1] * 6, 5), fmt(paper, [1] * 6, 6), fmt(paper, [1] * 6, 4), fmt(paper, [0, 1, 0, 1, 0, 1], 1)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    p = random.choice([0.5, 0.7, 0.85, 1.0])
    hi = random.choice([3, 9, 20])
    D = [[0] * N for _ in range(N)]
    for i in range(N):
        for j in range(N):
            if i != j: D[i][j] = random.randint(1, hi) if random.random() < p else -1
    if random.random() < 0.3:
        for i in range(N):
            for j in range(i + 1, N): D[j][i] = D[i][j]
    q = random.choice([0.0, 0.2, 0.4, 0.6, 0.9])
    red = [1 if random.random() < q else 0 for _ in range(N)]
    k = random.choice([0, 1, 1, 2, 2, 3, 4, 6])
    t = fmt(D, red, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
