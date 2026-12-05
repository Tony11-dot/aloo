import json, random
random.seed(104101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5],[-5],[0],[1,1],[-1,-1],[3,-3],[-3,3],[100]*10,[-100]*10,[-5,1,5,0,-7],[-4,-3,-2],[2,-2,2,-2],[1,-5,4,1],[-1,1,1,-1]]:
    add(arr(a))
add(arr([100]*1000)); add(arr([-100]*1000)); add(arr([100, -100] * 500))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([3, 10, 100])
    bias = random.choice([-1, 0, 0, 1])
    add(arr([max(-100, min(100, random.randint(-hi, hi) + bias * hi // 3)) for _ in range(n)]))

print(json.dumps(tests))
