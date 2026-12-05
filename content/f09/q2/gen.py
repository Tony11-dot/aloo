import json, random
random.seed(90201)
def fmt(a, src, dst): return f"{len(a)}\n{' '.join(a)}\n{src}\n{dst}" if a else f"0\n\n{src}\n{dst}"
def word(): 
    L = random.choice([1, 2, 3, 4, 6, 10, 30])
    return ''.join(random.choice('abcxyzABCXYZ') for _ in range(L))
tests = [fmt(['Hello', 'Hello', 'World'], 'Hello', 'Good'), fmt([], 'a', 'b'), fmt(['a'], 'a', 'b'), fmt(['a'], 'b', 'c'),
   fmt(['a', 'a'], 'a', 'z'), fmt(['a', 'b'], 'a', 'c'), fmt(['a', 'b'], 'b', 'c'), fmt(['a', 'b', 'c'], 'b', 'bb'),
   fmt(['a', 'b', 'c', 'd'], 'd', 'dd'), fmt(['a', 'b', 'c', 'd'], 'a', 'A'), fmt(['ab', 'abc', 'abcd'], 'abc', 'x'),
   fmt(['ab', 'abc', 'abcd'], 'ab', 'x'), fmt(['ab', 'abc', 'abcd'], 'abcd', 'x'), fmt(['ab', 'abc', 'abcd'], 'abcde', 'x'),
   fmt(['b'] * 7, 'b', 'a'), fmt(['b'] * 8, 'b', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'), fmt(['b'] * 9, 'a', 'c'), fmt(['b'] * 9, 'c', 'a'),
   fmt(['a', 'b', 'b', 'b', 'c'], 'b', 'q'), fmt(['A', 'B', 'a', 'b'], 'a', 'X'), fmt(['z' * 30, 'z' * 30], 'z' * 30, 'y' * 30)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    n = random.choice([1, 2, 3, 4, 5, 7, 8, 9, 15, 16, 17, 31, 32, 33, 50, 100, 255, 256, 257, 500, 1000, 3, 5, 9, 17]) if r < 0.7 else random.randint(1, 40)
    if n > 300 and random.random() < 0.6: n //= 4
    pool = [word() for _ in range(random.choice([1, 2, 3, 5, 12, 60]))]
    a = sorted(random.choice(pool) for _ in range(n))
    k = random.random()
    if a and k < 0.85: src = random.choice(a)
    elif k < 0.93: src = word()
    else: src = random.choice(['A', 'a', 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'])
    dst = random.choice([word(), word(), random.choice(pool), 'a'])
    t = fmt(a, src, dst)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
