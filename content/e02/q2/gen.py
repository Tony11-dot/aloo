import json, random, string
random.seed(2202)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
hand = ["daccbbea", "abcde", "zazazzbbbz", "a", "ab", "ba", "aa", "aba", "bab", "baab", "bbb", "abba",
        "zyz", "zyyyz", "zyyya", "ayyyz", "zzyzz", "yyzyy", "aazaa", "zaaaaaaaaaaz",
        L[::-1] + L[1:], L + L, L[::-1], L, "ba" * 20 + "b", "ab" * 20, "abab", "baba",
        "cbcbcbc", "cacbc", "ccbbaabbcc", "aabbaabbaa", "mmmnmmm", "nnnmnnn", "zyxwvwxyz", "zyxxxyz"]
tests = [fmt(list(s)) for s in hand]
tests.append(fmt([random.choice(L) for _ in range(1000)]))
tests.append(fmt(list(("zay" * 334)[:1000])))
tests.append(fmt(['q'] * 1000))
while len(tests) < 205:
    k = random.random()
    if k < 0.45:   # blocks of random letters
        a = []
        for _ in range(random.randint(1, 15)):
            a += [random.choice(L[:random.randint(2, 26)])] * random.choice([1, 1, 1, 2, 3, random.randint(1, 8)])
    elif k < 0.65:  # zig-zag: alternate high and low letters, with plateaus
        a = []
        for i in range(random.randint(3, 30)):
            c = random.choice(L[13:]) if i % 2 == 0 else random.choice(L[:13])
            a += [c] * random.choice([1, 1, 2, 3])
    elif k < 0.8:  # tiny alphabet, many equal neighbours
        alpha = L[:random.randint(2, 4)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 40))]
    elif k < 0.92:
        a = [random.choice(L) for _ in range(random.randint(1, 300))]
    else:          # long blocks
        a = []
        for _ in range(random.randint(2, 20)):
            a += [random.choice(L)] * random.randint(1, 40)
        a = a[:1000]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
