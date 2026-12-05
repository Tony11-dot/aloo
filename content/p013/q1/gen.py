import json, random
random.seed(101301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[0,0],[1,2,3],[0,0,0],[0,0,0,0,0],[-1,0,1,2,-1,-4],[-1,0,1],[-2,0,1,1,2],[1,-1,0,0],[-1,-1,2],[-1,-1,-1,2,2],[3,-1,-2,0],[0,0,0,0,1,-1],[-4,-1,-1,0,1,2],[100,-100,0],[-100,-100,200 if False else 100,100],[0,1,1],[2,-1,-1,-1,0,1,1]]:
    add(arr(a))
add(arr([0] * 300)); add(arr([-1, 1] * 150)); add(arr(list(range(-100, 101))[:300]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(3, 20), random.randint(20, 80), random.randint(80, 300) if random.random() < 0.1 else 40])
    hi = random.choice([2, 3, 5, 10, 30, 100])
    a = [random.randint(-hi, hi) for _ in range(n)]
    add(arr(a))

print(json.dumps(tests))
