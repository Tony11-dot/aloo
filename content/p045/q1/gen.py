import json, random
random.seed(104501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, b in [(0,0),(0,1),(1,1),(5,7),(12,15),(26,30),(2147483647,2147483647),(0,2147483647),(1,2147483647),(2147483646,2147483647),(1073741824,2147483647),(1073741823,1073741824),(8,8),(8,9),(7,8),(100,100),(600000000,700000000)]:
    add(f"{a} {b}")
while len(tests) < 200:
    a = random.choice([random.randint(0, 100), random.randint(0, 100000), random.randint(0, 2147483647)])
    d = random.choice([0, 1, 2, 3, 5, 20, 100, 1000, 10**5])
    b = min(2147483647, a + random.randint(0, d))
    add(f"{a} {b}")

print(json.dumps(tests))
