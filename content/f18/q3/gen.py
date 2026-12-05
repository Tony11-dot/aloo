import json, random
random.seed(180301)
def fmt(s): return f"{len(s)}\n{s}"
tests = [fmt("H2$$$tUn$$2"), fmt("o$m$o7$$ab"), fmt("df$$$$$$$x"), fmt("a$b"), fmt("a$$b"), fmt("ab$$c"), fmt("ab$$$c"), fmt("abc$$$d"), fmt("abc$$$$d"),
  fmt("a$$$$$$$$$$b"), fmt("a$b$c$d"), fmt("a$$b$$c$$d"), fmt("abcdefgh$$$$$$$$i"), fmt("abcdefgh$$$$$$$$$i"), fmt("x$$y$z$$$w"), fmt("hello$world"), fmt("Hello$$World")]
tests = list(dict.fromkeys(tests))
alpha = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
while len(tests) < 210:
    k = random.choice([2, 2, 3, 4, 6, 10, 20])
    wl = random.choice([1, 2, 3, 5, 8])
    dl = random.choice([1, 2, 3, 4, 6, 10])
    parts = []
    for i in range(k):
        parts.append(''.join(random.choice(alpha) for _ in range(random.randint(1, wl))))
        if i < k - 1: parts.append('$' * random.randint(1, dl))
    t = fmt(''.join(parts))
    if t not in tests: tests.append(t)
print(json.dumps(tests))
