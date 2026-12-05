import json, random
random.seed(260201)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def tele(n, span):
    if n == 1: return [random.randint(0, span)]
    left = tele(n // 2, span)
    right = sorted(random.sample(range(0, span + 1), n // 2))
    if random.random() < 0.5: right.reverse()
    return left + right
paper = [1, 10, 50, 10, 16, 32, 70, 81]
tests = [fmt(paper, 10), fmt(paper, 15), fmt(paper, 1), fmt(paper, 81), fmt(paper, 50), fmt(paper, 16), fmt(paper, 32), fmt(paper, 70), fmt(paper, 0), fmt(paper, 100),
  fmt([3, 4], 3), fmt([3, 4], 4), fmt([3, 4], 5), fmt([4, 3], 3), fmt([4, 3], 4), fmt([5, 5], 5), fmt([5, 5], 6), fmt([7, 1, 2, 3], 7), fmt([7, 1, 2, 3], 1), fmt([7, 9, 3, 2], 9), fmt([7, 9, 3, 2], 2), fmt([7, 9, 3, 2], 8),
  fmt([5, 4, 3, 2, 1, 0, -1, -2], 5), fmt([5, 4, 3, 2, 1, 0, -1, -2], -2), fmt([5, 4, 3, 2, 1, 0, -1, -2], 3)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 2, 4, 4, 8, 8, 16, 32, 64, 128, 256, 512])
    span = n * random.choice([1, 2, 5, 50])
    a = tele(n, span)
    r = random.random()
    if r < 0.8: x = random.choice(a)
    else: x = random.randint(-1, span + 1)
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
