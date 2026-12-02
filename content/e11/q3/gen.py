import json, random
random.seed(11303)
LO, HI = -2**31, 2**31 - 1
G = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"

def zigzag(n, lo, hi):
    """A random zigzag of length n with values in [lo, hi]."""
    a = [random.randint(lo + 1, hi - 1)]
    up = random.random() < 0.5
    for _ in range(n - 1):
        a.append(random.randint(a[-1] + 1, hi) if up else random.randint(lo, a[-1] - 1))
        up = not up
        if a[-1] in (lo, hi):  # cannot continue upward/downward from the edge; keep it valid
            up = a[-1] == lo
    return a

tests = [fmt([1, 5, 2, 8, 8, 3, 4]), fmt([1, 2, 3, 4]), fmt([6, 6, 6]), fmt([7]), fmt([1, 2]), fmt([2, 1]), fmt([3, 3]),
         fmt([1, 2, 1]), fmt([2, 1, 2]), fmt([1, 2, 2, 1]), fmt([1, 2, 1, 1, 2, 1, 2]), fmt([5, 4, 3, 2, 1]),
         fmt([LO, HI, LO, HI, LO]), fmt([HI, LO, HI, LO]), fmt([0, HI, LO, HI, 0]), fmt([LO, HI, 0]), fmt([HI, LO, 0]),
         fmt([0, LO, HI]), fmt([-1, HI, LO, 1]), fmt([LO, HI] * 1000), fmt([HI] * 500), fmt([LO] * 3), fmt([-G, G, -G, G, -G]),
         fmt([5, HI, 3, LO, 7, HI - 1, LO + 1, 0]), fmt([HI, HI - 1, HI, LO, LO + 1, LO]),
         fmt([1, 3] * 999 + [3, 1]), fmt([1, 3, 2, 4, 3, 5, 6, 7, 6, 8, 7, 9, 8]), fmt([4, 4, 1, 4, 1, 4, 4]),
         fmt([1, 2, 3, 2, 3, 2, 1]), fmt([0, 0, 1, 0, 1, 0, 1, 0]), fmt([9, 1, 9, 1, 9, 9, 1, 9]),
         fmt(list(range(2000))), fmt([LO, HI, HI, LO, LO, HI])]
while len(tests) < 205:
    r = random.random()
    n = random.choice([random.randint(1, 8), random.randint(3, 30), random.randint(10, 200)])
    if random.random() < 0.03:
        n = random.randint(800, 1500)
    if r < 0.25:      # tiny value range: many equal neighbours and repeated directions
        a = [random.randint(0, 3) for _ in range(n)]
    elif r < 0.45:    # random full int range: differences overflow an int
        a = [random.randint(LO, HI) for _ in range(n)]
    else:             # several zigzag pieces glued together (broken by equal or same-direction steps)
        a = []
        while len(a) < n:
            lo, hi = random.choice([(LO, HI), (-G, G), (-50, 50), (0, 1000)])
            piece = zigzag(random.randint(1, max(1, n // random.randint(1, 4))), lo, hi)
            if a and random.random() < 0.4:
                piece[0] = a[-1]  # equal neighbours at the joint
            a += piece
        a = a[:n]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
