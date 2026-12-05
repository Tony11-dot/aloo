import json, random
random.seed(106001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

import itertools, re
def evals(s):
    n = len(s); res = []
    for ops in itertools.product(['', '+', '-', '*'], repeat=n - 1):
        e = s[0] + ''.join(o + ch for o, ch in zip(ops, s[1:]))
        if re.search(r'(?<![0-9])0[0-9]', e): continue
        res.append(eval(e))
    return res
def fmt(s, t): return f"{len(s)}\n{' '.join(s)}\n{t}"
for s, t in [("123", 6), ("105", 5), ("232", 8), ("3456237490", 9191)[:2] if False else ("00", 0), ("0", 0), ("0", 1), ("5", 5), ("5", 6), ("12", 3), ("12", 12), ("12", 2), ("999", 729), ("1000", 1), ("99999999", 99999999), ("00000000", 0), ("12345678", 36), ("11111111", 11)]:
    if len(s) <= 8: add(fmt(s, t))
while len(tests) < 200:
    n = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 8, 8])
    w = random.choice([None, [1, 3, 3, 1, 1, 1, 1, 1, 1, 1], [3, 2, 1, 1, 1, 1, 1, 0, 0, 0], [1] * 10])
    s = ''.join(random.choices('0123456789', weights=w, k=n)) if w else ''.join(random.choice('0123456789') for _ in range(n))
    r = random.random()
    if r < 0.8:
        t = random.choice(evals(s))
    else:
        t = random.randint(-20, 100)
    add(fmt(s, t))

print(json.dumps(tests))
