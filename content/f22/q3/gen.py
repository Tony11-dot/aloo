import json, random
random.seed(220301)
def fmt(s, t): return f"{len(s)}\n{s}\n{len(t)}\n{t}"
tests = [fmt("jaaabcdefght", "jafa"), fmt("aaaacbbbccccaa"[:13], "aba"), fmt("aaaacbbbcccca", "aba"), fmt("abcaefght", "ay"), fmt("ab", "a"), fmt("ab", "b"), fmt("ab", "c"), fmt("aa", "a"), fmt("aab", "aa"), fmt("aab", "ab"),
  fmt("abc", "ab"), fmt("abcabc", "cab"), fmt("aaaa", "aaa"), fmt("aaaa", "aaaa"[:3]), fmt("abab", "bb"), fmt("abcdabcd", "dd"), fmt("zzzzzzzy", "yz"), fmt("yzzzzzzz", "zy"), fmt("a" * 10 + "b", "ab"), fmt("b" + "a" * 10, "ab"),
  fmt("adobecodebanc", "abc"), fmt("xyyzyzyx", "xyz")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200, 600])
    k = random.choice([1, 2, 2, 3, 3, 4, 6, 26])
    L = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    s = ''.join(random.choice(L) for _ in range(n))
    m = random.randint(1, max(1, min(n - 1, random.choice([1, 2, 3, 5, 12, 40]))))
    r = random.random()
    if r < 0.75:
        i = random.randrange(n - m + 1) if n - m >= 0 else 0
        t = list(s[i:i + m]); random.shuffle(t); t = ''.join(t)
        if len(t) >= n: t = t[:n - 1]
    else:
        t = ''.join(random.choice(L + ['z'] * random.randint(0, 1)) for _ in range(m))
    if not t or len(t) >= len(s): continue
    x = fmt(s, t)
    if x not in tests: tests.append(x)
print(json.dumps(tests))
