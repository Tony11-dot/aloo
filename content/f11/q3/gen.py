import json, random
random.seed(110301)
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
tests = [fmt("ababc"), fmt("db"), fmt("cbbb"), fmt("aa"), fmt("ab"), fmt("zz"), fmt("az"), fmt("a" * 10), fmt("z" * 10), fmt("abc"), fmt("cba"),
  fmt("aab"), fmt("abb"), fmt("abcde"), fmt("zyxwv"), fmt("abcdefghijklmnopqrstuvwxyz"), fmt("aabbcc"), fmt("mmmmmm"), fmt("bbbbbd"), fmt("acac"),
  fmt("a" * 100 + "z" * 100), fmt("a" * 50 + "b" * 50), fmt("yzyz")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 10, 15, 30, 60, 120, 300])
    k = random.choice([1, 2, 3, 4, 6, 10, 26])
    off = random.randint(0, 26 - k)
    alpha = [chr(97 + off + i) for i in range(k)]
    if random.random() < 0.3 and k > 1: alpha = random.sample([chr(97 + i) for i in range(26)], k)
    s = ''.join(random.choice(alpha) for _ in range(n))
    t = fmt(s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
