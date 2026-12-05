import json, random
random.seed(230301)
def fmt(s): return f"{len(s)}\n{s}"
tests = [fmt("abcabdca"), fmt("abaebdca"), fmt("aabcdfre"), fmt("a"), fmt("ab"), fmt("aa"), fmt("aba"), fmt("abca"), fmt("abcdefghijklmnopqrstuvwxyz"), fmt("abcdefghijklmnopqrstuvwxyza"), fmt("aaaa"),
  fmt("abab"), fmt("abcabc"), fmt("abcdabcdabcd"), fmt("aXa".lower()), fmt("abcdeedcba"), fmt("zabcdefghijklmnopqrstuvwxyz"), fmt("abcab" + "c" * 3), fmt("a" + "b" * 5), fmt("abababababab"), fmt("abcdea" + "bcdea"), fmt("abcdeabcdea")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    k = random.choice([1, 2, 3, 4, 5, 8, 13, 26])
    L = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 26, 40, 100, 400])
    mode = random.random()
    if mode < 0.35:
        s = ''.join(random.choice(L) for _ in range(n))
    elif mode < 0.7:
        # a cyclic pattern with a few defects: the gap is easy to guess but easy to get wrong
        p = ''.join(random.sample(L, len(L)))
        s = list((p * (n // len(p) + 1))[:n])
        for _ in range(random.choice([0, 0, 1, 2])):
            s[random.randrange(n)] = random.choice(L)
        s = ''.join(s)
    else:
        s = ''.join(random.sample('abcdefghijklmnopqrstuvwxyz', min(26, n)))
        if random.random() < 0.5 and n > 1:
            i = random.randrange(len(s)); j = random.randrange(len(s)); s = s[:j] + s[i] + s[j + 1:] if i != j else s
    t = fmt(s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
