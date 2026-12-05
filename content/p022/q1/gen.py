import json, random
random.seed(102201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5],[1,2],[2,1],[3,3],[7,7,7,7,7],[10,9,2,5,3,7,101,18],[0,1,0,3,2,3],[1,2,3,4,5],[5,4,3,2,1],[1,3,2,4,3,5],[-1000,1000],[1000,-1000],[1,5,2,6,3,7],[4,10,4,3,8,9],[2,2,3,3,4,4],[3,1,2,1,2,3]]:
    add(arr(a))
add(arr(list(range(-500, 500)))); add(arr(list(range(1000, 0, -1)))); add(arr([1, 2] * 500))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([2, 5, 20, 1000])
    r = random.random()
    if r < 0.6: a = [random.randint(-hi, hi) for _ in range(n)]
    else:
        a = sorted(random.randint(-hi, hi) for _ in range(n))
        for _ in range(random.randint(1, max(1, n // 4))):
            a[random.randrange(n)] = random.randint(-hi, hi)
    add(arr(a))

print(json.dumps(tests))
