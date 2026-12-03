import json, random, string
random.seed(2402)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("aAbBbcD")), fmt(list("xyZ")), fmt(['a']), fmt(['A']), fmt(list("aA")), fmt(list("Aa")), fmt(list("aa")), fmt(list("AA")), fmt(list("zZ")), fmt(list("zz")),
         fmt(list("aAaAaA")), fmt(list("abcABC")), fmt(list("abcDEF")), fmt(list(L + L.upper())), fmt(list(L)), fmt(list(L.upper())), fmt(list("aBcDeFgHiJkLmNoPqRsTuVwXyZ")),
         fmt(list("aaaaaaAbbbbB")), fmt(list("Mm")), fmt(list("mMmMnNn")), fmt(list("ABCa"))]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(4, 40), random.randint(30, 300)])
    alpha = random.sample(L, random.randint(1, 26)) if random.random() < 0.7 else list(L[:4])
    p = random.choice([0.2, 0.5, 0.8])
    a = [random.choice(alpha).upper() if random.random() < p else random.choice(alpha) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
