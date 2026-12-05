import json, random
random.seed(230401)
N = 5
def fmt(A): return '\n'.join(' '.join(map(str, r)) for r in A)
def mat(bits):
    A = [[1 if i == j else 0 for j in range(N)] for i in range(N)]; k = 0
    for i in range(N):
        for j in range(i + 1, N):
            A[i][j] = A[j][i] = bits[k]; k += 1
    return A
paper = [[1, 1, 0, 0, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [1, 1, 0, 0, 1]]
tests = [fmt(paper), fmt(mat([1] * 10)), fmt(mat([0] * 10)), fmt(mat([1, 1, 1, 1] + [0] * 6)), fmt(mat([0, 0, 0, 0, 1, 1, 1, 1, 1, 1]))]
tests = list(dict.fromkeys(tests))
seen = set()
while len(tests) < 210:
    p = random.choice([0.3, 0.5, 0.6, 0.7, 0.8, 0.9])
    bits = tuple(1 if random.random() < p else 0 for _ in range(10))
    if bits in seen: continue
    seen.add(bits)
    t = fmt(mat(bits))
    if t not in tests: tests.append(t)
print(json.dumps(tests))
