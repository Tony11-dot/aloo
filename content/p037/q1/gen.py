import json, random
random.seed(103701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for n in [1, 2, 4, 7, 10, 19, 20, 100, 989, 999, 1000, 1001, 2147483647, 2147483646, 1999999999, 999999999, 1000000000, 44, 68, 82, 3, 5, 6, 8, 9]:
    add(str(n))
def happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n); n = sum(int(d) ** 2 for d in str(n))
    return n == 1
while len(tests) < 200:
    hi = random.choice([30, 100, 1000, 100000, 2147483647])
    x = random.randint(1, hi)
    if random.random() < 0.55:
        for _ in range(500):
            if happy(x): break
            x = random.randint(1, hi)
    add(str(x))

print(json.dumps(tests))
