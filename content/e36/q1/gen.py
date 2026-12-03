import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3611)
for s in ["abacba", "bbbbb", "aabbbbc", "a", "ab", "abc", "abcabc", "cabac", "abcdefghijklmnopqrstuvwxyz",
          "zyxwvutsrqponmlkjihgfedcba", "aaaaabc", "cbaaaaa", "abbbbbbbbbc", "aabbaabbcc", "abcbabcba", "aaaabbbbaaaa",
          "abaaaabb", "abcabcabcab"]:
    add(fc(list(s)))
add(fc(['a'] * 1000))
add(fc(['a'] * 998 + ['b', 'c']))
add(fc(['c'] + ['a'] * 500 + ['b'] * 498 + ['c']))
add(fc(list(L) * 38 + ['a'] * 12))
while len(tests) < 205:
    r = random.random()
    if r < 0.45:
        k = random.randint(2, 6); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.randint(k, 40))]
    elif r < 0.75:
        k = random.randint(2, 8); alpha = random.sample(L, k)
        core = alpha[:]; random.shuffle(core)
        noise = alpha[:max(1, k - 2)]
        a = [random.choice(noise) for _ in range(random.randint(0, 25))] + core + [random.choice(noise) for _ in range(random.randint(0, 25))]
        if random.random() < 0.5:
            a = [random.choice(alpha) for _ in range(random.randint(0, 6))] + a
    elif r < 0.9:
        k = random.randint(1, 26); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.randint(1, 80))]
    else:
        k = random.choice([3, 10, 26]); alpha = random.sample(L, k)
        a = [random.choice(alpha) for _ in range(random.choice([300, 1000]))]
    add(fc(a[:1000]))

print(json.dumps(tests))
