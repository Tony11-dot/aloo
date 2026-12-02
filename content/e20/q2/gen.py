import json, random, string
random.seed(2002)
AL = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
def de_bruijn(k):
    # a cyclic sequence over k letters in which every ordered pair appears exactly once
    a, seq = [0] * 3, []
    def db(t, p):
        if t > 2:
            if 2 % p == 0:
                seq.extend(a[1:p + 1])
        else:
            a[t] = a[t - p]
            db(t + 1, p)
            for j in range(a[t - p] + 1, k):
                a[t] = j
                db(t + 1, t)
    db(1, 1)
    seq.append(seq[0])  # make it linear: k*k + 1 letters, all k*k pairs
    return [AL[x] for x in seq]
words = ["z", "ab", "ba", "aa", "zz", "aaaaa", "banana", "abba", "abab", "azba", "zayb", "abcba", "abcabc",
         "mississippi", "aabbaabb", AL, AL + AL, AL[::-1], AL + AL[::-1], "ab" * 500, "abc" * 300, "az" * 10 + "ba",
         "zyxwvutsrqponmlkjihgfedcbaz", "qq" + "q" * 98, "xyzzyx", "abcdefghijklmnopqrstuvwxyzz"]
tests = [fmt(list(w)) for w in words]
for k in (2, 3, 5, 10, 26):
    tests.append(fmt(de_bruijn(k)))
db = de_bruijn(26)
tests.append(fmt(db[:-1]))           # 676 letters: one pair short
tests.append(fmt(db[300:] + db[:300]))  # a rotation
while len(tests) < 200:
    r = random.random()
    if r < 0.3:  # small alphabet
        alpha = AL[:random.randint(1, 5)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 40))]
    elif r < 0.55:
        alpha = random.sample(AL, random.randint(3, 12))
        a = [random.choice(alpha) for _ in range(random.randint(10, 300))]
    elif r < 0.85:
        a = [random.choice(AL) for _ in range(random.randint(2, 600))]
    else:  # long: most of the 676 pairs appear
        a = [random.choice(AL) for _ in range(random.randint(600, 2500))]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
