import json, random
random.seed(3001001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def L(a):
    """n, then the values (a chain from its first node, a queue from its head)"""
    return (str(len(a)) + "\n" + " ".join(map(str, a))).rstrip()

for a, x in [([], 0), ([5], 5), ([5], 4), ([5], 6), ([-3], -4), ([1, 2, 3], 0), ([1, 2, 3], 3), ([3, 3, 3], 3), ([3, 3, 3], 2),
             ([4, 9, 1, 9, 6], 5), ([2, 3], 3), ([10, -10], 0), ([1000, -1000], 999), ([-1000] * 5, -1000), ([7, 1, 1, 1, 8], 7)]:
    add(L(a) + "\n" + str(x))
while len(tests) < 200:
    n = random.choice([random.randint(0, 6), random.randint(1, 30), random.randint(30, 300)])
    hi = random.choice([5, 50, 1000])
    a = [random.randint(-hi, hi) for _ in range(n)]
    x = random.choice(a) if a and random.random() < 0.5 else random.randint(-hi, hi)
    add(L(a) + "\n" + str(x))

print(json.dumps(tests))
