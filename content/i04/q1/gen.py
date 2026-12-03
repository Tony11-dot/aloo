import json, random
random.seed(70401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

L = 'abcdefghijklmnopqrstuvwxyz'
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["abcbda", "kkkk", "abba", "a", "ab", "aa", "abcabc", "abcdefghijklmnopqrstuvwxyz", "abcdefghijklmnopqrstuvwxyza", "zyxwvutsrqponmlkjihgfedcbaz",
          "abab", "abcb", "dvdf", "tmmzuxt", "aabbcc", "abcddcba", "xyzzyx", "aba", "abca", "pqrsqpt"]:
    add(fmt(list(s)))
add(fmt(list(L * 70)))
add(fmt(list('a' * 300)))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    k = random.randint(1, 26)
    al = random.sample(L, k)
    r = random.random()
    if r < 0.2:
        s = [random.choice(al) for _ in range(n)]
    elif r < 0.6:                               # long distinct stretches
        s = []
        while len(s) < n:
            p = al[:]; random.shuffle(p)
            s += p[:random.randint(1, len(p))]
        s = s[:n]
    else:
        s = []
        while len(s) < n:
            if s and random.random() < 0.15:
                s.append(random.choice(s[-random.randint(1, min(len(s), 10)):]))
            else:
                s.append(random.choice(al))
    add(fmt(s))

print(json.dumps(tests))
