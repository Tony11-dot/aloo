import json, random
random.seed(101701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for p, h in [([1],1),([1],5),([10000],1),([10000],10000),([10000],7),([3,6,7,11],8),([30,11,23],3),([30,11,23,4,20],5),([30,11,23,4,20],6),([30,11,23,4,20],12),([5,5],2),([5,5],3),([5,5],10),([1,1,1,1],4),([1,1,1,1],100),([9999,10000],2),([2,2,2],4),([10,1,1],5)]:
    add(arr(p) + "\n" + str(h))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 30), random.randint(30, 200), random.randint(200, 1000) if random.random() < 0.05 else 80])
    hi = random.choice([5, 50, 1000, 10000])
    p = [random.randint(1, hi) for _ in range(n)]
    r = random.random()
    if r < 0.2: h = n
    elif r < 0.5: h = n + random.randint(0, n)
    elif r < 0.8: h = random.randint(n, max(n, sum(p) // 3 + n))
    else: h = random.randint(n, min(1000000, sum(p) + n))
    add(arr(p) + "\n" + str(min(h, 1000000)))

print(json.dumps(tests))
