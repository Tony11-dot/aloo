import json, random
random.seed(101001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[5],[-7],[-7,5,5],[5,-7,5],[5,5,-7],[4,1,2,1,2],[1,1,2],[0,0,3],[0,3,0],[3,0,0],[-30000,30000,30000],[30000,-30000,-30000],[1,2,1,3,2],[-1,-1,-2,-2,9]]:
    add(arr(a))
while len(tests) < 200:
    k = random.choice([0, 1, 2, 4, 20, 100, 400, 999 if random.random() < 0.05 else 50])
    vals = random.sample(range(-30000, 30001), k + 1)
    a = vals[:k] * 2 + [vals[k]]
    r = random.random()
    if r < 0.8: random.shuffle(a)
    elif r < 0.9: a = [vals[k]] + vals[:k] * 2
    add(arr(a))

print(json.dumps(tests))
