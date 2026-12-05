import json, random
random.seed(105401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

add(arr([5])); add(arr([1, 1])); add(arr([1, 2])); add(arr([1, 1, 2])); add(arr([4, 5, 6])); add(arr([2, 2, 2, 2, 2, 2, 2, 2])); add(arr([1, 2, 3, 4, 5, 6, 7, 8])); add(arr([-10, 10, -10, 10])); add(arr([1, 2, 1, 2, 1, 2, 1, 2])); add(arr([3, 1, 3, 1, 2]))
while len(tests) < 200:
    n = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 8, 8])
    r = random.choice([1, 2, 3, 5, 10])
    add(arr([random.randint(-r, r) for _ in range(n)]))

print(json.dumps(tests))
