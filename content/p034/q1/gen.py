import json, random
random.seed(103401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for x in [0, 1, 2, 3, 7, 8, 13, 64, 255, 256, 1023, 2**30, 2**30 - 1, 2**31 - 1, 2**31 - 2, 2**16, 2**16 - 1, 1431655765, 715827882]:
    add(str(x))
while len(tests) < 200:
    k = random.randint(0, 31)
    bits = random.sample(range(31), min(k, 31))
    x = sum(1 << b for b in bits)
    if random.random() < 0.2: x = random.randint(0, 2**31 - 1)
    if random.random() < 0.2: x = random.randint(0, 1000)
    add(str(x))

print(json.dumps(tests))
