import json, random
random.seed(160201)
def fmt(ws): return f"{len(ws)}\n{' '.join(ws)}"
def mk(lens):
    return [''.join(random.choice('abcxyz') for _ in range(L)) for L in lens]
tests = [fmt(["a", "ab", "cc", "abcd"]), fmt(["zzz", "aaaaaaa"]), fmt(["abc", "az", "aaaaaaa"]), fmt(["a", "bb"]), fmt(["a", "a", "bb"]),
  fmt(["a", "bb", "ccc", "dddd", "eeeee"]), fmt(["aaaa", "a", "a", "a", "a", "a", "bbbbb"]), fmt(["a"] + ["b"] * 8 + ["cc"]),
  fmt(["a"] + ["bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"] * 8), fmt(["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "b", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "b", "c", "dd", "ee"])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 7, 9, 16, 33, 100, 300])
    hi = random.choice([2, 3, 5, 10, 30])
    lens = [random.randint(1, hi) for _ in range(n)]
    mode = random.random()
    if mode < 0.25: lens = sorted(lens)
    elif mode < 0.4: lens = [max(1, hi - 1)] * n
    lens[0] = random.randint(1, max(1, hi // 2))
    lens[-1] = random.randint(lens[0] + 1, 30)
    t = fmt(mk(lens))
    if t not in tests: tests.append(t)
print(json.dumps(tests))
