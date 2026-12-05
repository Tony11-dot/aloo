import json, random
random.seed(104201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5],[-100],[1,1],[1,2],[1,1,1],[1,1,2],[1,2,2],[1,2,3],[0,0,1,1,1,2],[-3,-3,-3,-3],[-100,100],[-100,-100,100,100]]:
    add(arr(a))
add(arr([7] * 2000)); add(arr(sorted(list(range(-100, 101)) * 9)[:2000]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    r = random.choice([1, 2, 5, 20, 100])
    add(arr(sorted(random.randint(-r, r) for _ in range(n))))

print(json.dumps(tests))
