import json, random
random.seed(105501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def mk(n, L, k):
    order = random.sample(range(n), L)
    nxt = [-1] * n
    for a, b in zip(order, order[1:]): nxt[a] = b
    inl = set(order)
    for i in range(n):
        if i not in inl: nxt[i] = random.choice([-1] + order)
    head = order[0] if L else -1
    return f"{n}\n{' '.join(map(str, nxt))}\n{head} {k}"
add("1\n-1\n0 1"); add("1\n-1\n-1 1"); add("1\n-1\n0 300"); add("2\n1 -1\n0 2"); add("2\n1 -1\n0 1"); add("2\n-1 0\n1 2"); add("5\n1 2 3 4 -1\n0 2"); add("5\n1 2 3 4 -1\n0 3"); add("3\n1 2 -1\n0 5")
add(mk(300, 300, 1)); add(mk(300, 300, 300)); add(mk(300, 300, 2)); add(mk(300, 300, 7)); add(mk(300, 0, 3)); add(mk(300, 299, 299))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 300)])
    L = random.randint(1, n) if random.random() < 0.7 else n
    k = random.choice([1, 2, 3, 4, random.randint(1, L + 2), random.randint(1, 10)])
    add(mk(n, L, min(k, 300)))

print(json.dumps(tests))
