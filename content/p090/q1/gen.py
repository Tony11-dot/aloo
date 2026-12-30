import json, random
random.seed(109002)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t); tests.append(t)
def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"
# every index before the last is >= 1 => the end is always reachable
for a in [[0], [5], [1, 0], [2, 3, 1, 1, 4], [1, 1, 1, 1], [3, 1, 1, 1],
          [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [2, 1, 1, 1, 1], [4, 1, 1, 1, 1],
          [1, 1, 1, 1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [10, 1, 1, 1, 1, 1],
          [1, 3, 1, 1, 1, 1, 1, 1], [2, 3, 1, 1, 2, 4, 2, 0]]:
    add(arr(a))
# stress: all ones (n-1 jumps), one big first jump
add(arr([1] * 1000))
add(arr([999] + [1] * 999))
add(arr([max(1, (i * 7) % 5 + 1) for i in range(800)] + [0]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40),
                       random.randint(40, 300), 1000 if random.random() < 0.04 else 100])
    hi = random.choice([1, 2, 3, 5, max(1, n // 4)])
    a = [random.randint(1, hi) for _ in range(max(0, n - 1))] + ([random.randint(0, hi)] if n >= 1 else [])
    add(arr(a[:n]))
print(json.dumps(tests))
