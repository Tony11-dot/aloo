import json, random, string
random.seed(202)
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
tests = [fmt(list("aabcbdd")), fmt(list("zzzzz")), fmt(list("ababab")), fmt(['q']), fmt(list("ab")), fmt(list("aba")),
         fmt(list(string.ascii_lowercase)), fmt(list(string.ascii_lowercase * 2)), fmt(list("abcba")), fmt(list("aabbccbbaa"))]
while len(tests) < 205:
    k = random.random()
    if k < 0.55:  # build from blocks, then break some of them
        letters = random.sample(string.ascii_lowercase, random.randint(1, 12))
        a = []
        for c in letters: a += [c] * random.randint(1, 5)
        for _ in range(random.randint(0, 3)):
            if a: a.insert(random.randint(0, len(a)), random.choice(letters))
    elif k < 0.75:
        alpha = string.ascii_lowercase[:random.randint(1, 6)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 40))]
    elif k < 0.82:
        a = [random.choice(string.ascii_lowercase) for _ in range(random.randint(1, 300))]
    else:  # long runs
        a = []
        for _ in range(random.randint(1, 8)):
            a += [random.choice(string.ascii_lowercase)] * random.randint(1, 30)
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
