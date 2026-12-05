import json, random
random.seed(100401)
NAMES = ["roey", "shaked", "yoav", "dana", "omer", "noa", "lior", "tal", "maya", "eli", "ron", "gal"]
SONG = ["elik", "belik", "bili", "bili", "Boom!", "eeny", "meeny", "miny", "moe", "Boom", "boom!", "Boom!!", "BOOM!", "ab", "x"]
def fmt(p, w): return f"{len(p)}\n{' '.join(p)}\n{len(w)}\n{' '.join(w)}"
tests = [fmt(["roey","shaked","yoav"], ["elik","belik","bili","bili","Boom!"]), fmt(["a"], ["Boom!"]), fmt(["a"], ["x", "Boom!", "y"]),
  fmt(["a","b"], ["Boom!"]), fmt(["a","b"], ["x","Boom!"]), fmt(["a","b","c"], ["Boom!"]), fmt(["a","b","c"], ["Boom!","Boom!"]),
  fmt(["a","b","c"], ["x","Boom!","y"]), fmt(["a","b","c","d"], ["Boom!","x"]), fmt(["a","b","c","d"], ["x","x","x","Boom!"]),
  fmt(["a","b","c","d","e"], ["Boom!","Boom!","Boom!","Boom!","Boom!"]), fmt(["a","b"], ["x","y","Boom!"]), fmt(["a","b"], ["x","y","z","Boom!"]),
  fmt(["a","b","c","d","e","f","g","h"], ["Boom!"]), fmt(["a","b","c","d","e","f","g","h"], ["x","y","Boom!","z","w"]),
  fmt(["a","b","c"], ["Boom!", "Boom"]), fmt(["a","b","c"], ["Boom", "Boom!"])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8])
    k = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 15])
    if n >= 6: k = min(k, 10)
    p = random.sample(NAMES, n) if random.random() < 0.8 else [random.choice(NAMES) for _ in range(n)]
    nb = random.choice([1, 1, 1, 2, 3, k])
    nb = max(1, min(nb, k))
    pos = set(random.sample(range(k), nb))
    w = ["Boom!" if i in pos else random.choice([x for x in SONG if x != "Boom!"]) for i in range(k)]
    t = fmt(p, w)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
