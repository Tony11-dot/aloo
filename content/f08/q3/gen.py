import json, random
random.seed(80301)
LET = "abcdefghijklmnopqrstuvwxyz"
def fmt(s, t): return f"{len(s)}\n{' '.join(s)}\n{len(t)}\n{' '.join(t)}"
tests = [fmt("adobecodebanc", "abc"), fmt("abcab", "aa"), fmt("a", "a"), fmt("a", "b"), fmt("ab", "ba"), fmt("aab", "ab"), fmt("abc", "abc"), fmt("abc", "abcd"),
  fmt("aaaa", "aa"), fmt("aaaa", "aaaaa"), fmt("xabcx", "cab"), fmt("zzzabczzz", "abc"), fmt("abbbbbbbbc", "ac"), fmt("cbaebabacd", "abc"), fmt("a" * 100 + "b", "ab")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 8, 15, 40, 100, 300, 600])
    alpha = random.choice(["ab", "abc", "abcd", "abcdef", LET[:10], LET])
    s = "".join(random.choice(alpha) for _ in range(n))
    r = random.random()
    m = random.choice([1, 2, 3, 4, 6, 10, 20])
    if r < 0.8:
        i = random.randrange(n); j = min(n, i + random.randint(1, 40))
        pool = list(s[i:j]); random.shuffle(pool)
        t = "".join(pool[:m]) or s[0]
    else:
        t = "".join(random.choice(alpha + random.choice(["", "z"])) for _ in range(m))
    t = t[:100]
    x = fmt(s, t)
    if x not in tests: tests.append(x)
print(json.dumps(tests))
