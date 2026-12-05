import json, random
random.seed(105901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(r, c, v): return f"{r} {c}\n" + " ".join(map(str, v))
add(fmt(1, 1, [0])); add(fmt(1, 1, [-30])); add(fmt(1, 1, [30])); add(fmt(3, 3, [-2, -3, 3, -5, -10, 1, 10, 30, -5])); add(fmt(1, 2, [5, 7])); add(fmt(2, 1, [-5, 3])); add(fmt(2, 2, [0, 0, 0, 0])); add(fmt(20, 20, [-30] * 400)); add(fmt(20, 20, [30] * 400)); add(fmt(1, 20, [-1] * 20)); add(fmt(20, 1, [-30] * 20))
while len(tests) < 200:
    r = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 20, random.randint(1, 20)]); c = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 20, random.randint(1, 20)])
    lo, hi = random.choice([(-30, 10), (-30, 0), (-20, 5), (-10, 3), (-5, 2), (-30, 30)])
    add(fmt(r, c, [random.randint(lo, hi) for _ in range(r * c)]))

print(json.dumps(tests))
