import json, random, string
random.seed(2502)
LO, UP = string.ascii_lowercase, string.ascii_uppercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
def occ(i, k):
    # k occurrences of the i-th letter, each one randomly lowercase or uppercase
    return [random.choice((LO[i], UP[i])) for _ in range(k)]

hand = ["aBcbAadC", "xyzxyz", "qQqQq", "a", "A", "aA", "aa", "AA", "ab", "aAa", "aB", "bB", "abAB", "abcABC",
        "abcabcabc", "aabbccddeeffgghhiijjkkllmmnnooppqqrrssttuuvvwwxxyyzz", LO + UP, LO + LO + "Q", UP + UP,
        "zZzZ", "mMnNoOpP", "aabbbcccc", "AbBa", "QqWwEeRrTtYy"]
tests = [fmt(list(s)) for s in hand]
tests.append(fmt([random.choice(LO + UP) for _ in range(1000)]))
tests.append(fmt([c for i in range(26) for c in occ(i, 2)] * 1))
while len(tests) < 200:
    r = random.random()
    letters = random.sample(range(26), random.randint(1, 26))
    a = []
    for i in letters:
        if r < 0.6:
            k = random.choice([1, 2, 2, 2, 3, 4, random.randint(1, 8)])
        elif r < 0.85:
            k = random.choice([2, 3])
        else:
            k = random.randint(1, 40)
        a += occ(i, k)
    random.shuffle(a)
    a = a[:1000]
    if random.random() < 0.1:   # only one case
        a = [c.lower() for c in a] if random.random() < 0.5 else [c.upper() for c in a]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
