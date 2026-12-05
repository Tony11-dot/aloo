import json, random
random.seed(100601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[5],[0,0],[0,1],[1,0],[1,2,3],[0,0,0,0],[0,3,0,5,2],[-1,0,-2,7],[0,-1],[3,0,0,0,4],[0,0,0,9],[9,0,0,0],[1,0,1,0,1,0],[1000,0,-1000,0]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    pz = random.choice([0.1, 0.3, 0.5, 0.8, 0.95])
    neg = random.random() < 0.5
    a = [0 if random.random() < pz else (random.randint(-1000, 1000) or 7) if neg else random.randint(1, 1000) for _ in range(n)]
    add(arr(a))

print(json.dumps(tests))
