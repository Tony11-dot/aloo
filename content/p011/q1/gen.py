import json, random
random.seed(101101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0,0],[5,3],[3,5],[10,15,20],[1,100,1,1,1,100],[0,0,0],[999,999],[999,0,999],[1,2,3,4],[4,3,2,1],[0,999,0,999,0],[5,5,5,5,5],[1,100,1,100,1,100,1],[100,1,100,1,100]]:
    add(arr(a))
add(arr([999] * 1000)); add(arr([0] * 1000)); add(arr([999, 0] * 500))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([3, 20, 999])
    r = random.random()
    if r < 0.6: a = [random.randint(0, hi) for _ in range(n)]
    else: a = [random.choice([0, hi]) if random.random() < 0.7 else random.randint(0, hi) for _ in range(n)]
    add(arr(a))

print(json.dumps(tests))
