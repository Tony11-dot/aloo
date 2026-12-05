import json, random
random.seed(250301)
def fmt(s): return f"{len(s)}\n{s}"
tests = [fmt("hello"), fmt("adrar"), fmt("ayay"), fmt(""), fmt("a"), fmt("ab"), fmt("aa"), fmt("aab"), fmt("abc"), fmt("abcabc"), fmt("aabbcc"), fmt("aabbccd"), fmt("aabbccdd"), fmt("aabbccde"), fmt("abcdefghijklmnopqrstuvwxyz"),
  fmt("abcdefghijklmnopqrstuvwxyz" * 2), fmt("abcdefghijklmnopqrstuvwxyz" * 2 + "q"), fmt("radar"), fmt("software"), fmt("zzzzz"), fmt("zzzzy"), fmt("zzyyx"), fmt("zyx")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    k = random.choice([1, 2, 3, 4, 6, 10, 26])
    L = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    n = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 50, 100, 400])
    r = random.random()
    if r < 0.5:
        # make a palindrome multiset, then shuffle: always feasible
        half = [random.choice(L) for _ in range(n // 2)]
        s = half + ([random.choice(L)] if n % 2 else []) + half[::-1]
        if random.random() < 0.25 and n >= 2:
            s[random.randrange(n)] = random.choice(L)          # maybe break it
    else:
        s = [random.choice(L) for _ in range(n)]
    random.shuffle(s)
    if s == s[::-1] and random.random() < 0.85: continue
    t = fmt(''.join(s))
    if t not in tests: tests.append(t)
print(json.dumps(tests))
