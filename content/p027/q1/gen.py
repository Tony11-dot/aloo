import json, random
random.seed(102701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(a, k): return arr(a) + "\n" + str(k)
for a, k in [([5],1),([1,3,-1,-3,5,3,6,7],3),([4,2,9],1),([4,2,9],3),([4,2,9],2),([1,2,3,4,5],2),([5,4,3,2,1],2),([5,5,5,5],2),([5,5,5,5],4),([1,-1],1),([1,-1],2),([9,1,1,1,9],3),([-10000,10000,-10000],2),([2,2,1,1,2,2],3),([7,1,2,3,4],3),([1,2,3,4,7],3),([3,1,3,1,3],3)]:
    add(fmt(a, k))
add(fmt(list(range(1500)), 750)); add(fmt(list(range(1500, 0, -1)), 750)); add(fmt([0] * 1500, 1)); add(fmt([7] * 1500, 1500))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1500) if random.random() < 0.05 else 100])
    hi = random.choice([3, 20, 10000])
    k = random.choice([1, 2, 3, random.randint(1, n), n, max(1, n // 2)])
    k = max(1, min(n, k))
    r = random.random()
    if r < 0.6: a = [random.randint(-hi, hi) for _ in range(n)]
    elif r < 0.8: a = sorted(random.randint(-hi, hi) for _ in range(n))
    else: a = sorted((random.randint(-hi, hi) for _ in range(n)), reverse=True)
    add(fmt(a, k))

print(json.dumps(tests))
