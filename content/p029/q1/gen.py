import json, random
random.seed(102901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[1],[7],[100],[3,1,5],[1,5],[5,1],[0,0],[0,5],[5,0],[1,1,1],[100,100,100],[3,1,5,8],[9,76,64,21],[2,2,2,2,2],[1,2,3,4,5],[5,4,3,2,1],[0,100,0],[100,0,100]]:
    add(arr(a))
add(arr([100] * 40)); add(arr(list(range(1, 41)))); add(arr(list(range(40, 0, -1)))); add(arr([0, 100] * 20))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(4, 15), random.randint(15, 40), 40, 39])
    hi = random.choice([2, 9, 100])
    add(arr([random.randint(0, hi) for _ in range(n)]))

print(json.dumps(tests))
