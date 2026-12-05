import json, random
random.seed(260301)
def fmt(a, b): return f"{len(a)}\n{a}\n{len(b)}\n{b}"
tests = [fmt("hello", "low"), fmt("hello", "hole"), fmt("curious", "coast"), fmt("a", "a"), fmt("a", "b"), fmt("ab", "a"), fmt("ab", "b"), fmt("abc", "b"), fmt("abcabc", "c"), fmt("aaaa", "b"), fmt("aaaa", "a"),
  fmt("abcdefghijklmnopqrstuvwxyz", "m"), fmt("abcdefghijklmnopqrstuvwxyz", "abcdefghijklmnopqrstuvwxyz"), fmt("abcdefghijklmnopqrstuvwxyz", "z"), fmt("abcdefghijklmnopqrstuvwxyz", "a"), fmt("xxxxyxx", "y"), fmt("yxxxxyxx", "y"), fmt("xyyyyyxx", "x"), fmt("abab" * 20, "c")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200, 600])
    k = random.choice([1, 2, 3, 5, 8, 26])
    L = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    s1 = ''.join(random.choice(L) for _ in range(n))
    m = random.choice([1, 1, 2, 3, 5])
    if random.random() < 0.8:
        s2 = ''.join(random.choice(L) for _ in range(m))
    else:
        s2 = ''.join(random.choice('abcdefghijklmnopqrstuvwxyz') for _ in range(m))
    t = fmt(s1, s2)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
