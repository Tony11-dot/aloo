import json, random
random.seed(105601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for n in [0, 1, 2, 9, 10, 11, 12, 13, 19, 20, 21, 99, 100, 101, 110, 111, 112, 199, 200, 999, 1000, 1001, 1010, 1111, 9999, 10000, 99999, 100000, 1000000, 10**9, 10**9 - 1, 999999999, 100000000, 100000001, 1999999999 // 2]:
    add(str(n))
while len(tests) < 200:
    d = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9])
    n = random.randint(0, 10 ** d)
    if random.random() < 0.3: n = int(''.join(random.choice('01') for _ in range(d)) or '0')
    add(str(min(n, 10**9)))

print(json.dumps(tests))
