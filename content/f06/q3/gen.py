import json, random
random.seed(60301)
def fmt(ws): return str(len(ws)) + "\n" + "\n".join(f"{len(w)} {w}" for w in ws)
LET = "abcdefghijklmnopqrstuvwxyz"
tests = [fmt(["flower","flow","flight"]), fmt(["dog","racecar","car"]), fmt(["abc"]), fmt(["a"]), fmt(["a","a"]), fmt(["a","b"]), fmt(["ab","a"]),
  fmt(["a","ab"]), fmt(["abc","abc","abc"]), fmt(["abc","abcd","ab"]), fmt(["abcd","abcd","abce"]), fmt(["x"*20, "x"*20]), fmt(["x"*20, "x"*19]),
  fmt(["interview","internet","interval","internal"]), fmt(["abc","abd","xbc"]), fmt(["zebra","zoo","zip","zap"])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 2, 3, 4, 6, 10, 25, 50])
    alpha = random.choice(["ab", "abc", LET, "xyz"])
    base = "".join(random.choice(alpha) for _ in range(random.randint(1, 20)))
    p = random.randint(0, len(base))
    ws = []
    for _ in range(n):
        tail = "".join(random.choice(alpha) for _ in range(random.randint(0, 20 - p)))
        w = base[:p] + tail
        if not w: w = random.choice(alpha)
        ws.append(w)
    t = fmt(ws)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
