import json, random, string
random.seed(7202)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("abacab")), fmt(list("zzzz")), fmt(list("cat")), fmt(['q']), fmt(list("aa")), fmt(list("ab")),
         fmt(list(L)), fmt(list(L * 2)), fmt(list(L + L[::-1])), fmt(list("abba")), fmt(list("aaabbb")),
         fmt(list("mississippi")), fmt(['a'] * 10000), fmt(['z'] * 9999 + ['y']), fmt([L[i % 26] for i in range(5000)]),
         fmt(["a", "b"] * 1000), fmt(['k'] * 100 + ['j'] * 100), fmt(list("abcdefghij" * 3))]
while len(tests) < 200:
    r = random.random()
    if r < 0.30:      # tiny alphabets: many repeats
        alpha = L[:random.randint(1, 4)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 30))]
    elif r < 0.55:    # full alphabet, small/medium
        a = [random.choice(L) for _ in range(random.randint(2, 120))]
    elif r < 0.75:    # skewed: one letter dominates
        dom = random.choice(L)
        a = [dom if random.random() < 0.7 else random.choice(L) for _ in range(random.randint(2, 300))]
    elif r < 0.95:    # blocks of letters (pairs are not only adjacent)
        a = []
        for _ in range(random.randint(1, 8)):
            a += [random.choice(L)] * random.randint(1, 20)
        if random.random() < 0.5:
            random.shuffle(a)
    else:             # large
        alpha = L[:random.randint(1, 26)]
        a = [random.choice(alpha) for _ in range(random.randint(1000, 2500))]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
