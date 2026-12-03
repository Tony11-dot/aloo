import json, random
random.seed(70301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def roman(x):
    out = ''
    for v, r in [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]:
        while x >= v:
            out += r; x -= v
    return out
def fmt(x):
    r = roman(x)
    return f"{len(r)}\n{' '.join(r)}"
for x in [1, 2, 3, 4, 5, 6, 8, 9, 10, 14, 19, 40, 49, 58, 90, 94, 99, 400, 444, 499, 900, 999, 1994, 3888, 3999, 3000, 2024, 1000, 500, 1666]:
    add(fmt(x))
for x in range(1, 4000):
    if len(tests) >= 120: break
    if x % 37 == 0: add(fmt(x))
while len(tests) < 200:
    r = random.random()
    x = random.randint(1, 20) if r < 0.15 else random.randint(1, 400) if r < 0.5 else random.randint(1, 3999)
    add(fmt(x))

print(json.dumps(tests))
