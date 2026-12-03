import json, random, string
random.seed(2602)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("bacbcc")), fmt(list("aabb")), fmt(['z']), fmt(['a']), fmt(list("ab")), fmt(list("ba")), fmt(list("zzy")), fmt(list("aaz")), fmt(list("abc")),
         fmt(list("cba")), fmt(list(L)), fmt(list(L * 2)), fmt(list(L * 2 + "a")), fmt(list("mmmnnnooo")), fmt(['a'] * 999 + ['z']), fmt(['z'] * 999 + ['a']), fmt(['q'] * 1000),
         fmt(list("abbccc")), fmt(list("cccbba")), fmt(list("xxyyzz"))]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(2, 40), random.randint(30, 400)])
    if random.random() < 0.03: n = random.randint(800, 1000)
    alpha = L[:random.randint(1, 26)] if random.random() < 0.5 else ''.join(random.sample(L, random.randint(1, 6)))
    a = [random.choice(alpha) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
