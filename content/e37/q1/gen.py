import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3711)
for s in ["dedeefe", "zzzz", "babac", "abbbcc", "a", "ab", "aab", "abc", "aabb", "abcdefghijklmnopqrstuvwxyz",
          "aabcdefghijklmnopqrstuvwxyz", "bbbbbbbbbbbbbbbbbbbbbbbbbbc", "aaabbbccc", "abcabcabcz", "zzy", "yzz"]:
    add(fc(list(s)))
add(fc(['a'] * 1000))
add(fc(['a'] * 999 + ['b']))
add(fc(list(L) * 38 + ['a'] * 12))
while len(tests) < 205:
    r = random.random()
    if r < 0.8:
        k = random.randint(2, 26); alpha = random.sample(L, k)
        a = []
        for c in alpha: a += [c] * random.choice([1, 1, 2, 3, 4, random.randint(1, 12)])
        random.shuffle(a)
    else:
        k = random.randint(2, 26); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.choice([50, 300, 1000]))]
    add(fc(a[:1000]))

print(json.dumps(tests))
