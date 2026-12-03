import json, random, string
random.seed(2202)
ALPHA = string.ascii_letters + string.digits + "!#$*+-.=?@_~"
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("babac")), fmt(list("#7#77")), fmt(list("ab")), fmt(list("ba")), fmt(['a']), fmt(['~']), fmt(['!']), fmt(list("aA")), fmt(list("Aa")),
         fmt(list("zzyy")), fmt(list("0a0a")), fmt(list("a1a1b")), fmt(list("a" * 500 + "b" * 500)), fmt(list("b" * 500 + "a" * 500)), fmt(list("~!~!")),
         fmt(list("xyzxyz")), fmt(list("9z9z")), fmt(list("Zz")), fmt(list("zZzZ")), fmt(list("a" * 999 + "~"))]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(2, 40), random.randint(30, 400)])
    if random.random() < 0.04: n = random.randint(800, 1000)
    alpha = random.choice([ALPHA, ALPHA[:random.randint(1, 5)], "!#7a", string.digits, random.sample(ALPHA, 3)])
    a = [random.choice(alpha) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
