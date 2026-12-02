import json, random, string
random.seed(8202)
V, C = "aeiou", "bcdfghjklmnpqrstvwxyz"
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
def trapped(a): return sum(a[i] in V and a[i - 1] in C and a[i + 1] in C for i in range(1, len(a) - 1))
words = ["programming", "abeecod", "kayak", "banana", "a", "b", "ab", "ba", "aba", "bab", "aaa", "bbb", "bub", "uba",
         "bau", "xyz", "yay", "yoyo", "aeiou", "bcdfg", "tutu", "queue", "education", "onomatopoeia", "rhythm",
         "abracadabra", "supercalifragilistic", "ubu", "bububu", "ububub", "eye", "pop", "ooo", "mom", "hello"]
tests = [fmt(list(w)) for w in words]
tests += [fmt(list("ba" * 500)), fmt(list("ab" * 500)), fmt(list("bab" * 333)), fmt(list("bu") * 500), fmt(['u'] * 1000),
          fmt(['z'] * 1000), fmt(list("tuk" * 333))]
while len(tests) < 205:
    r = random.random()
    n = random.choice([random.randint(3, 8), random.randint(6, 25), random.randint(10, 80), random.randint(50, 400)])
    if r < 0.15:
        n = random.randint(600, 1000) if random.random() < 0.2 else n
    p = random.choice([0.25, 0.35, 0.45, 0.6])
    a = [random.choice(V) if random.random() < p else random.choice(C) for _ in range(n)]
    if random.random() < 0.3:  # make the edges vowels next to consonants: they must not count
        a[0] = random.choice(V)
        a[-1] = random.choice(V)
        if n >= 3:
            a[1] = random.choice(C)
            a[-2] = random.choice(C)
    if random.random() < 0.2:  # lots of 'u' and 'y'
        a = [random.choice("uuuyyb") for _ in range(n)]
    if trapped(a) == 0 and random.random() < 0.75:
        continue  # keep answers of 0 a minority
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
