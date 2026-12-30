import json, random
random.seed(108901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[5], [0], [1], [2, 7, 9, 3, 1], [2, 1, 1, 2], [1, 2, 3, 1], [0, 0, 0],
          [5, 1, 1, 5], [100, 1, 1, 100], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1],
          [2, 1, 1, 2, 1, 1, 2], [1000] * 6, [0] * 6, [10, 0, 0, 0, 10],
          [3, 10, 3, 1, 2], [1, 1, 1, 1, 1, 1, 1]]:
    add(arr(a))
# big stress
add(arr([1000] * 2000))
add(arr([i % 7 for i in range(1500)]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40),
                       random.randint(40, 300), 2000 if random.random() < 0.04 else 100])
    hi = random.choice([2, 10, 100, 1000])
    add(arr([random.randint(0, hi) for _ in range(n)]))

print(json.dumps(tests))
