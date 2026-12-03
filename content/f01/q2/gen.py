import json, random, string
random.seed(10201)
L = string.ascii_lowercase
def fmt(strs, m):
    return str(len(strs)) + "\n" + "\n".join(f"{len(s)} {s}" for s in strs) + f"\n{m}"
def word(l): return "".join(random.choice(L) for _ in range(l))
tests = [fmt(["I","love","computer","science"], 2), fmt(["I","love","computer","science"], 1), fmt(["I","love","computer","science"], 3),
         fmt(["I","love","computer","science"], 4), fmt(["a"], 1), fmt(["abcdefghij"], 1), fmt(["a","b"], 1), fmt(["a","b"], 2),
         fmt(["aaaaaaaaaa","b","b","b"], 2), fmt(["b","b","b","aaaaaaaaaa"], 2), fmt(["b","aaaaaaaaaa","b"], 2),
         fmt(["ab"]*6, 3), fmt(["ab"]*6, 4), fmt(["ab"]*6, 5), fmt(["abcdefghij"]*5, 2), fmt(["a"]*10, 3),
         fmt(["abc","d","efgh","i","jk"], 2), fmt(["x","yyyyyyyyyy","z","w"], 4)]
while len(tests) < 210:
    r = random.random()
    if r < 0.25: n = random.randint(1, 6)
    elif r < 0.85: n = random.randint(2, 40)
    else: n = random.randint(100, 400)
    mode = random.random()
    if mode < 0.5: lens = [random.randint(1, 10) for _ in range(n)]
    elif mode < 0.75: lens = [random.choice([1, 2, 10]) for _ in range(n)]
    else:
        lens = [random.randint(1, 3) for _ in range(n)]
        if random.random() < 0.7: lens[random.randrange(n)] = 10
    strs = [word(l) for l in lens]
    m = random.choice([1, 2, 3, n, max(1, n - 1), random.randint(1, n), random.randint(1, n), random.randint(1, max(1, n // 3))])
    m = max(1, min(n, m))
    t = fmt(strs, m)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
