import json, random
random.seed(70702)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

L = 'abcdefghijklmnopqrstuvwxyz'
def fmt(a, b): return f"{len(a)}\n{' '.join(a)}\n{len(b)}\n{' '.join(b)}"
for a, b in [("flaw", "lawn"), ("cat", "dog"), ("abc", "abc"), ("a", "b"), ("a", "a"), ("a", "ab"), ("ab", "a"), ("ab", "ba"), ("abc", "yabd"), ("kitten", "sitting"),
             ("horse", "ros"), ("intention", "execution"), ("aaaa", "aa"), ("abcd", "dcba"), ("a" * 200, "b" * 200), ("a" * 200, "a" * 199), ("ab" * 100, "ba" * 100), ("sunday", "saturday"),
             ("zzz", "z"), ("abcdef", "azced")]:
    add(fmt(a, b))
def mutate(s, k, al):
    s = list(s)
    for _ in range(k):
        r = random.random()
        if r < 0.33 and s:
            s.pop(random.randrange(len(s)))
        elif r < 0.66 and len(s) < 200:
            s.insert(random.randint(0, len(s)), random.choice(al))
        elif s:
            s[random.randrange(len(s))] = random.choice(al)
    return s or [random.choice(al)]
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 12), random.randint(10, 40), random.randint(40, 120), random.randint(120, 200) if random.random() < 0.3 else 30])
    al = random.sample(L, random.choice([2, 3, 4, 8, 26]))
    a = [random.choice(al) for _ in range(n)]
    r = random.random()
    if r < 0.5:
        b = mutate(a, random.randint(1, max(2, n // 3)), al)
    elif r < 0.65:
        b = a[random.randint(0, n - 1):] or a
    else:
        b = [random.choice(al) for _ in range(random.randint(1, min(200, n + 10)))]
    add(fmt(a, b))

print(json.dumps(tests))
