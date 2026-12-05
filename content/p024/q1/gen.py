import json, random
random.seed(102401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(iv): return str(len(iv)) + "\n" + "\n".join(f"{a} {b}" for a, b in iv)
for iv in [[(0,1)],[(0,1000)],[(1,3),(2,4),(3,5)],[(1,4),(2,5),(3,6)],[(1,2),(2,3),(3,4)],[(1,2),(1,2)],[(1,2),(1,2),(1,2)],[(1,10),(2,3),(4,5),(6,7)],[(1,100),(11,22),(1,11),(2,12)],[(0,5),(3,4),(4,9),(5,8)],[(1,2),(2,3),(3,4),(1,3)],[(0,1000),(0,1),(1,2)],[(2,3),(1,5)],[(1,5),(2,3)],[(1,3),(3,5),(0,10)],[(5,6),(1,2),(3,4)]]:
    add(fmt(iv))
add(fmt([(i, i + 1) for i in range(500)])); add(fmt([(0, 1000)] * 500)); add(fmt([(i, i + 2) for i in range(500)]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 20), random.randint(20, 100), random.randint(100, 500) if random.random() < 0.05 else 50])
    T = random.choice([10, 30, 100, 1000])
    mx = random.choice([2, 5, 20, T])
    iv = []
    for _ in range(n):
        s = random.randint(0, T - 1)
        e = min(T, s + random.randint(1, mx))
        iv.append((s, e))
    add(fmt(iv))

print(json.dumps(tests))
