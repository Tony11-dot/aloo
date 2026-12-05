import json, random
random.seed(150201)
def inten(w): return sum(map(ord, w))
def fmt(words, s):
    words = sorted(words, key=inten)
    return f"{len(words)}\n{' '.join(words)}\n{s}"
def word(alpha, lo=1, hi=12): return ''.join(random.choice(alpha) for _ in range(random.randint(lo, hi)))
tests = [fmt(["egg", "date", "apple", "banana", "carrot"], "cat"), fmt(["a"], "z"), fmt(["a", "b"], "c"), fmt(["b", "a"], "a"),
  fmt(["a", "c"], "b"), fmt(["ab", "ba", "cc"], "bc"), fmt(["a", "a", "a"], "a"), fmt(["a", "a", "b", "b"], "b"),
  fmt(["abc", "bbb", "cba"], "abc"), fmt(["zzzzzzzzzzzz", "a"], "m"), fmt(["a", "zzzzzzzzzzzz"], "zzzzzzzzzzzy"),
  fmt(["dog", "cat", "ant", "eel", "fox"], "gnu")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 12, 20, 50, 120])
    alpha = random.choice(["ab", "abc", "abcd", "abcdefghij", "abcdefghijklmnopqrstuvwxyz", "xyz"])
    words = [word(alpha, 1, random.choice([2, 3, 6, 12])) for _ in range(n)]
    s = word(alpha, 1, random.choice([2, 3, 6, 12]))
    ws = sorted(words, key=inten)
    best = min(abs(inten(w) - inten(s)) for w in ws)
    if abs(inten(ws[0]) - inten(s)) == best and random.random() < 0.85: continue
    t = fmt(words, s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
