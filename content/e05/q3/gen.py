import json, random
random.seed(2503)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
def w32(x): return (x + 2**31) % 2**32 - 2**31

def answer(a, wrap=False):
    f = w32 if wrap else (lambda x: x)
    total, left = f(sum(a)), 0
    for i, v in enumerate(a):
        if f(left) == f(total - left - v):
            return i
        left = f(left + v)
    return -1

def parts(target, lo, hi, k):
    # k values in [lo, hi] summing to target, or None
    vals = [random.randint(lo, hi) for _ in range(k - 1)]
    last = target - sum(vals)
    for _ in range(200):
        if lo <= last <= hi:
            return vals + [last]
        j = random.randrange(k - 1)
        step = (last - lo if last < lo else last - hi)
        vals[j] = max(lo, min(hi, vals[j] + step))
        last = target - sum(vals)
    return None

def with_pivot(nl, nr, lo, hi):
    # nl values, then the pivot, then nr values; both sides have the same sum
    for _ in range(50):
        if nr == 0 or nl == 0:   # one side is empty: the other must sum to 0
            k = nl + nr
            side = [0] if k == 1 else (parts(0, lo, hi, k) if k > 1 else [])
            left, right = (side, []) if nr == 0 else ([], side)
        else:
            left = [random.randint(lo, hi) for _ in range(nl)]
            right = parts(sum(left), lo, hi, nr) if nr > 1 else ([sum(left)] if lo <= sum(left) <= hi else None)
        if left is not None and right is not None:
            return left + [random.randint(lo, hi)] + right
        nr = nl = max(nl, nr)    # unbalanced sizes may be impossible: retry with equal sides
    return None

tests = [fmt([-7, 1, 5, 2, -4, 3, 0]), fmt([1, 2, 3]), fmt([42]), fmt([0]), fmt([-B]), fmt([5, 5]), fmt([0, 0]),
         fmt([0, 7]), fmt([7, 0]), fmt([1, -1, 1]), fmt([1, 0, 1]), fmt([0, 0, 0, 0, 0]), fmt([2, 3, -1, 8, 4]),
         fmt([1, 3, 5, 2, 2]), fmt([B, B, 5, B, B]), fmt([B, B, B, -B, -B, -B, 3]), fmt([3, B, B, -B, -B]),
         fmt([-B] * 7), fmt([B] * 6), fmt([B] * 1001), fmt([1, 2, 3, 0, 0, 0, 6]),
         fmt([5, -5, 5, -5, 5]), fmt([4, 1, 0, 0, 0, 4]), fmt([10, -10, 3, 10, -10])]
# int overflow traps: left and right differ by exactly 2^32, so 32-bit sums "see" a fake equilibrium
traps = [[B, B, B, B, 294967296, 5], [B, B, B, B, 294967296, 9, 0], [-B, -B, -B, -B, -294967296, 1]]
for a in traps:
    tests.append(fmt(a))
made = 0
while made < 14:
    nl, nr = random.randint(4, 12), random.randint(4, 12)
    left = [random.randint(-B, B) for _ in range(nl)]
    shift = random.choice([2**32, -2**32])
    right = parts(sum(left) + shift, -B, B, nr)
    if right is None:
        continue
    a = left + [random.randint(-B, B)] + right
    if random.random() < 0.5:   # sometimes add a real equilibrium later on
        a += [random.randint(-B, B) for _ in range(random.randint(1, 5))]
    if answer(a) != answer(a, wrap=True) and fmt(a) not in tests:
        tests.append(fmt(a)); made += 1
while len(tests) < 200:
    r = random.random()
    big = random.random() < 0.4
    lo, hi = (-B, B) if big else random.choice([(-10, 10), (-100, 100), (0, 50), (-1000, 1000)])
    if r < 0.55:    # a planted equilibrium index
        nl = random.choice([0, 1, random.randint(1, 10), random.randint(5, 80), random.randint(50, 300)])
        nr = random.choice([0, 1, random.randint(1, 10), random.randint(5, 80), random.randint(50, 300)])
        a = with_pivot(nl, nr, lo, hi)
        if a is None:
            continue
        if random.random() < 0.3:   # zeros after the pivot create several equilibria in a row
            p = nl
            a = a[:p + 1] + [0] * random.randint(1, 4) + a[p + 1:]
    elif r < 0.7:   # mirror-symmetric arrays: the middle is an equilibrium (maybe not the first)
        half = [random.randint(lo, hi) for _ in range(random.randint(1, 60))]
        a = half + [random.randint(lo, hi)] + half[::-1]
    else:           # random arrays, usually without an equilibrium
        a = [random.randint(lo, hi) for _ in range(random.randint(1, 300))]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
