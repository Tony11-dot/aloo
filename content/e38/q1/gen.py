import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3811)
for s in ["badcb", "xxyy", "mamtazm", "a", "z", "aa", "ab", "aab", "abc", "abab", "abcdefghijklmnopqrstuvwxyz",
          "aabbccddeeffgghhiijjkkllmmnnooppqqrrssttuuvvwwxxyyzz", "abcabc", "abca", "aabc", "abbc", "abcc", "aaab",
          "abcdefghijklmnopqrstuvwxyza", "aabbbcdd"]:
    add(fc(list(s)))
add(fc(['a'] * 1000))
add(fc(list(L) * 38 + ['a'] * 12))
add(fc(list(L)))
while len(tests) < 205:
    r = random.random()
    if r < 0.85:
        k = random.randint(1, 26); alpha = random.sample(L, k)
        a = []
        for c in alpha: a += [c] * random.choice([1, 1, 1, 2, 2, 3, random.randint(1, 8)])
        random.shuffle(a)
        if random.random() < 0.3: a.sort()
    else:
        k = random.randint(2, 26); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.choice([20, 100, 300, 1000]))]
    add(fc(a[:1000]))

print(json.dumps(tests))
