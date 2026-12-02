import json, random
random.seed(1503)
B = 10**9
W = 2**32
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
def answer(a):
    s = c = 0
    for x in a:
        c += x == s
        s += x
    return c
def chain(n, start):
    # every element (after the first) equals the sum before it, while it stays in range
    a = [start]
    while len(a) < n:
        s = sum(a)
        a.append(s if -B <= s <= B else random.randint(-B, B))
    return a
def wrap_trap(before, v, sign):
    # elements that bring the true running sum from `before` to v + sign * 2^32,
    # followed by v itself: an int running sum wraps around to exactly v there
    target = v + sign * W - before
    k = max(1, -(-abs(target) // (9 * 10**8)))
    part = [target // k] * k
    part[-1] += target - sum(part)
    return part + [v]
tests = [fmt([3, 3, 6, 1, 13, 26]), fmt([0, 0, 0]), fmt([-2, -2, 5, -4]), fmt([0]), fmt([5]), fmt([-5]),
         fmt([1, 1]), fmt([0, 1]), fmt([1, 0]), fmt([2, 2, 4, 8, 16]), fmt([0] * 2000), fmt([B] * 2000),
         fmt([-B] * 700), fmt([B, B, B, B, 294967296, 0]), fmt([B, B, B, B, 294967296 + 5, 5]),
         fmt([-B, -B, -B, -B, -294967296, 0]), fmt(chain(31, 1)), fmt(chain(31, -1)), fmt(chain(40, 0)),
         fmt([7, 7, 14, 28, -56, 0, 0, 0]), fmt([1, -1, 0, 0, 5, 5, 10]), fmt([B, B]), fmt([-B, -B, -2 * 10**9 // 2])]
zero = sum(1 for t in tests if answer(list(map(int, t.split('\n')[1].split()))) == 0)
while len(tests) < 200:
    r = random.random()
    if r < 0.5:
        n = random.randint(2, 30)
    elif r < 0.9:
        n = random.randint(30, 250)
    else:
        n = random.randint(250, 700)
    vr = random.choice([3, 20, 1000, B])
    a = []
    s = 0
    p = random.choice([0.1, 0.3, 0.6])
    for i in range(n):
        if random.random() < p and -B <= s <= B:
            x = s  # a planted match
        else:
            x = random.randint(-vr, vr)
        a.append(x)
        s += x
    if vr == B and random.random() < 0.6:  # plant int-overflow traps
        for _ in range(random.randint(1, 3)):
            pos = random.randint(0, len(a))
            a[pos:pos] = wrap_trap(sum(a[:pos]), random.randint(-7 * 10**8, 7 * 10**8), random.choice([1, -1]))
        a = a[:2000]
    if answer(a) == 0:
        if zero >= 30:
            continue
        zero += 1
    t = fmt(a)
    if t not in tests:
        tests.append(t)
for t in tests:
    a = list(map(int, t.split('\n')[1].split()))
    assert 1 <= len(a) <= 2000 and all(-B <= x <= B for x in a)
print(json.dumps(tests))
