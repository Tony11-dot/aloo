import json, random
random.seed(101601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, t in [([5],5),([5],6),([5],1),([1,1,1],10),([1,1,1],3),([1,1,1],2),([2,3,1,2,4,3],7),([1,4,4],4),([1,2,3,4,5],11),([1,2,3,4,5],15),([1,2,3,4,5],16),([10,1,1,1,10],11),([10,1,1,1,10],12),([1000]*5,2000000),([1000]*5,5000),([1000]*5,4999),([3,1,7],7),([7,1,3],7)]:
    add(arr(a) + "\n" + str(t))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    hi = random.choice([3, 10, 100, 1000])
    a = [random.randint(1, hi) for _ in range(n)]
    tot = sum(a)
    r = random.random()
    if r < 0.1: t = tot + random.randint(1, 5)
    elif r < 0.2: t = tot
    elif r < 0.3: t = random.randint(1, hi)
    else: t = random.randint(1, max(1, tot // random.choice([1, 2, 5, 20])))
    add(arr(a) + "\n" + str(min(t, 2000000)))

print(json.dumps(tests))
