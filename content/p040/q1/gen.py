import json, random
random.seed(104001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for x in [0, 1, 2, 3, 4, 8, 9, 15, 16, 17, 99, 100, 2147483647, 2147395600, 2147395599, 2147395601, 2147483646, 46340 * 46340, 46339 * 46339 + 1, 1000000, 999999, 65536, 65535]:
    add(str(x))
while len(tests) < 200:
    r = random.randint(0, 46340)
    c = random.random()
    if c < 0.3: x = r * r
    elif c < 0.5: x = min(2147483647, r * r + random.choice([-1, 1]))
    elif c < 0.8: x = random.randint(0, 2147483647)
    else: x = random.randint(0, 5000)
    add(str(max(0, x)))

print(json.dumps(tests))
