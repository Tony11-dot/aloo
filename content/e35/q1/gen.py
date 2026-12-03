import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3511)
for s in ["aabca", "aaaa", "cbaabc", "a", "z", "ab", "ba", "abc", "aab", "abab", "abcdefghijklmnopqrstuvwxyz",
          "zyxwvutsrqponmlkjihgfedcba", "aaaaaaaaaaaaaaaaaaaaaaaaaz", "zaaaaaaaaaaaaaaaaaaaaaaaaa", "abcabcabc",
          "aabbcc", "abbbbbbbc", "bbbbbbbbba", "aaabbbaaa", "abcdabcd"]:
    add(fc(list(s)))
add(fc(['a'] * 1000))
add(fc(list(L) * 38 + ['a'] * 12))
add(fc(['q'] * 999 + ['r']))
while len(tests) < 205:
    r = random.random()
    if r < 0.45:
        k = random.randint(1, 26); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.randint(1, 30))]
    elif r < 0.85:
        k = random.randint(2, 26); alpha = random.sample(L, k); j = random.randint(1, k - 1)
        a = [random.choice(alpha[:j]) for _ in range(random.randint(1, 60))]
        rest = alpha[j:]; random.shuffle(rest)
        for c in rest:
            a += [random.choice(alpha[:j]) for _ in range(random.randint(0, 15))] + [c]
        a += [random.choice(alpha) for _ in range(random.randint(0, 20))]
    else:
        k = random.randint(1, 26); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.choice([100, 300, 1000]))]
    add(fc(a[:1000]))

print(json.dumps(tests))
