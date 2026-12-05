import json, random
random.seed(180401)
def fmt(ws): return f"{len(ws)}\n" + '\n'.join(f"{len(w)} {w}" for w in ws)
tests = [fmt(["hi", "banana", "apple", "oranges"]), fmt(["CAT", "dogs", "fireflies", "pants", "spidErS"]), fmt(["AMAZONas", "tesla", "3APPLeS", "MeTA", "GOOGLe", "HnM"]),
  fmt(["a"]), fmt(["b", "a"]), fmt(["a", "bc"]), fmt(["bc", "a"]), fmt(["ab", "c"]), fmt(["xyz", "ab"]), fmt(["E", "tt", "Uuu"]), fmt(["bcd", "ae", "f"]), fmt(["rhythm", "sky", "by", "a"])]
tests = list(dict.fromkeys(tests))
alphas = ['abcdefghijklmnopqrstuvwxyz', 'aeiou', 'abcdeAEIOUxyz', 'AEIOUBCD0123', 'bcdfg', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz']
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 12])
    lens = random.sample(range(1, 15), n) if n <= 14 else None
    al = random.choice(alphas)
    ws = [''.join(random.choice(al) for _ in range(L)) for L in lens]
    t = fmt(ws)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
