import json, random
random.seed(40201)
def fmt(a, k): return f"{len(a)}\n" + "\n".join(a) + f"\n{k}"
def chain(n, k, alpha, maxmid):
    # n strings, k-overlaps J_0..J_{n-2} pairwise different
    need = n - 1
    if need > len(alpha) ** k: return None
    js = set()
    while len(js) < need:
        js.add("".join(random.choice(alpha) for _ in range(k)))
    js = sorted(js); random.shuffle(js)   # sorted first: a set's order changes with Python's hash seed, the tests must not
    def mid(): return "".join(random.choice(alpha) for _ in range(random.randint(0, maxmid)))
    if n == 1:
        s = "".join(random.choice(alpha) for _ in range(random.randint(max(1, k), 30)))
        return [s]
    strs = [mid() + js[0]]
    for i in range(1, n - 1):
        strs.append(js[i - 1] + mid() + js[i])
    strs.append(js[n - 2] + mid())
    if any(len(s) > 30 or len(s) < k for s in strs): return None
    return strs
def make(n, k, alpha, maxmid):
    for _ in range(50):
        c = chain(n, k, alpha, maxmid)
        if c: break
    else: return None
    first, rest = c[0], c[1:]
    rest.sort(key=lambda s: s[:k])
    if len(set(s[:k] for s in rest)) != len(rest): return None
    return fmt([first] + rest, k)
tests = ["4\nZBCDE\nAZBY\nDEXFG\nFGCAZ\n2", "1\nHELLO\n3", "3\nab\nbc\ncd\n1", "2\nab\nbc\n1", "2\nabc\nbcd\n2", "2\nabc\ncde\n1",
  "2\nabcd\nabcd\n4", "3\nabcd\ncdab\nabcd\n2"]
tests = [t for t in tests if t != "3\nabcd\ncdab\nabcd\n2" and t != "2\nabcd\nabcd\n4"]
for _ in range(200000):
    if len(tests) >= 210: break
    n = random.choice([1, 2, 3, 3, 4, 5, 6, 8, 10, 15, 20, 26])
    k = random.choice([1, 1, 2, 2, 3, 3, 4, 5, 8, 12])
    alpha = random.choice(["AB", "ABC", "ABCD", "ABCDE", "AZ", "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "XYZ"])
    t = make(n, k, alpha, random.choice([0, 1, 2, 4, 10]))
    if t and t not in tests: tests.append(t)
print(json.dumps(tests))
