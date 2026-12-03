import json, random, string
random.seed(2102)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("babccc")), fmt(list("aab")), fmt(list("abbd")), fmt(['a']), fmt(['b']), fmt(['z']), fmt(list("bb")),
         fmt(list("abb")), fmt(list("abbccc")), fmt(list("zzzzzzzzzzzzzzzzzzzzzzzzzz")), fmt(list("zzzzzzzzzzzzzzzzzzzzzzzzzzz")),
         fmt(list("aa")), fmt(list("dddd")), fmt(list("ddd")), fmt(list("ddddd")), fmt(list("abc")), fmt(list("cba"))]
while len(tests) < 205:
    r = random.random()
    if r < 0.8:
        a = []
        for i, c in enumerate(L):
            m = random.choice([i + 1, i + 1, 0, random.randint(0, 6), i, i + 2])
            if i > 12: m = random.choice([i + 1, 0, 0, 0, 1, 2])
            if random.random() < 0.6 and i < 8: m = i + 1 if random.random() < 0.7 else m
            a += [c] * m
        random.shuffle(a)
        if not a: a = [random.choice(L)]
        a = a[:1000]
    else:
        alpha = L[:random.randint(1, 26)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 40))]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
