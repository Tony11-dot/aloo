import json, random
random.seed(130301)
def fmt(strs): return f"{len(strs)}\n" + "\n".join(f"{len(x)} {' '.join(x)}" for x in strs)
def rs(L, alpha=None):
    alpha = alpha or [chr(c) for c in range(33, 127)]
    return ''.join(random.choice(alpha) for _ in range(L))
tests = [fmt(["100","53","0","0000"]), fmt(["1","2","3","3","2"]), fmt(["aaa","10",""]), fmt([]), fmt([""]), fmt(["", ""]), fmt(["a"]), fmt(["b", "a"]),
  fmt(["zzzzzzzzzz", "}}}}}}}}}}", "~~~~~~~~~~", "a"]), fmt(["~" * 10] * 3), fmt(["~" * 10, "}" * 10, "~" * 9 + "}", ""]), fmt(["ba", "ab", "c", "aa"]),
  fmt(["9" * 10, "0" * 10, "5" * 10]), fmt(["abc", "cba", "bca", "d", "ccc"]), fmt(["z" * 10, "y" * 10, "x" * 10, "w" * 10, "v" * 10, "z" * 9 + "a"])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 12, 20, 40, 100])
    mode = random.random()
    strs = []
    for _ in range(n):
        if mode < 0.35: strs.append(rs(random.randint(0, 10)))
        elif mode < 0.6: strs.append(rs(random.randint(0, 10), list("abc012")))
        elif mode < 0.8: strs.append(rs(random.randint(7, 10), [chr(c) for c in range(100, 127)]))
        else: strs.append(rs(random.randint(0, 3), list("01")))
    t = fmt(strs)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
