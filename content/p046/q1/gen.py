import json, random
random.seed(104601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(r, c, v): return f"{r} {c}\n" + " ".join(map(str, v))
add(fmt(1, 1, [5])); add(fmt(1, 4, [1, 2, 3, 4])); add(fmt(4, 1, [1, 2, 3, 4])); add(fmt(2, 3, range(1, 7))); add(fmt(3, 2, range(1, 7))); add(fmt(3, 3, range(1, 10))); add(fmt(2, 2, [1, 2, 3, 4])); add(fmt(20, 20, range(1, 401))); add(fmt(1, 20, range(20))); add(fmt(20, 1, range(20))); add(fmt(5, 4, range(20)))
while len(tests) < 200:
    r = random.choice([1, 2, 3, 4, 5, 6, 7, 10, 20, random.randint(1, 20)]); c = random.choice([1, 2, 3, 4, 5, 6, 7, 10, 20, random.randint(1, 20)])
    hi = random.choice([9, 1000])
    add(fmt(r, c, [random.randint(-hi, hi) for _ in range(r * c)]))

print(json.dumps(tests))
