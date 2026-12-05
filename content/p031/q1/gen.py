import json, random
random.seed(103101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def mk(n, L):
    order = random.sample(range(n), L)
    nxt = [-1] * n
    for a, b in zip(order, order[1:]): nxt[a] = b
    inl = set(order)
    for i in range(n):
        if i not in inl: nxt[i] = random.choice([-1] + order)
    val = [random.randint(-1000, 1000) for _ in range(n)]
    return f"{n}\n{' '.join(map(str, val))}\n{n}\n{' '.join(map(str, nxt))}\n{order[0]}"
add("1\n7\n1\n-1\n0"); add("2\n1 2\n2\n1 -1\n0"); add("2\n1 2\n2\n-1 0\n1"); add("3\n1 2 3\n3\n1 2 -1\n0"); add("3\n1 2 3\n3\n-1 -1 -1\n1")
add(mk(300, 300)); add(mk(300, 299)); add(mk(300, 1)); add(mk(300, 2))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 300)])
    L = random.randint(1, n) if random.random() < 0.6 else n
    add(mk(n, L))

print(json.dumps(tests))
