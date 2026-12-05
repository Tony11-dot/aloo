import json, random
random.seed(104301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def mk(n, L, back):
    order = random.sample(range(n), L)
    nxt = [-1] * n
    for a, b in zip(order, order[1:]): nxt[a] = b
    if back is not None: nxt[order[-1]] = order[back]
    inl = set(order)
    for i in range(n):
        if i not in inl: nxt[i] = random.choice([-1] + order)
    return f"{n}\n{' '.join(map(str, nxt))}\n{order[0]}"
add("1\n-1\n0"); add("1\n0\n0"); add("2\n1 0\n0"); add("2\n1 1\n0"); add("2\n1 -1\n0"); add("3\n-1 -1 -1\n-1"); add("3\n1 2 0\n0"); add("4\n1 2 3 1\n0"); add("3\n1 2 -1\n0")
add(mk(500, 500, 0)); add(mk(500, 500, 499)); add(mk(500, 500, None)); add(mk(500, 1, 0))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 500)])
    L = random.randint(1, n) if random.random() < 0.7 else n
    back = random.randrange(L) if random.random() < 0.65 else None
    add(mk(n, L, back))

print(json.dumps(tests))
