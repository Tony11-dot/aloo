import json, random
random.seed(102301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def reachable(a):
    far = 0
    for i, v in enumerate(a):
        if i > far: return False
        far = max(far, i + v)
    return far >= len(a) - 1
def fix(a):
    far = 0
    for i in range(len(a) - 1):
        if i > far: return None
        far = max(far, i + a[i])
        if far == i and i == far:  # stuck at i with a zero
            a[i] = random.randint(1, 3); far = i + a[i]
    return a
for a in [[0],[5],[1,0],[2,0],[1,1],[1,1,1],[2,3,1,1,4],[2,3,0,1,4],[3,2,1],[3,0,0,0],[1,2,3,4,5],[5,1,1,1,1,1],[1,1,1,1,1,1],[4,1,1,3,1,1,1],[10,1,1,1,1,1,1,1,1,1,1],[1,4,1,1,1,1,1],[2,1,1,1,1]]:
    assert reachable(a); add(arr(a))
add(arr([1] * 2000)); add(arr([100] * 2000)); add(arr([1] * 1999 + [0])); add(arr([100] + [0] * 99 + [1]))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    hi = random.choice([1, 2, 3, 5, 10, 100])
    a = [random.randint(0, hi) for _ in range(n)]
    far = 0
    for i in range(n - 1):
        far = max(far, i + a[i])
        if far <= i:
            a[i] = random.randint(1, hi); far = i + a[i]
    assert reachable(a)
    add(arr(a))

print(json.dumps(tests))
