import json, random
random.seed(103901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

import random as _r
def sim(ops):
    st = []
    for o in ops:
        if o == 2001:
            if len(st) < 2: return None
            st.append(st[-1] + st[-2])
        elif o == 2002:
            if not st: return None
            st.append(2 * st[-1])
        elif o == 2003:
            if not st: return None
            st.pop()
        else: st.append(o)
        if (st and abs(st[-1]) > 10**9) or abs(sum(st)) > 10**9: return None
    return st
for ops in [[5],[-7],[1,2],[3,4,2001],[3,2002],[3,2003],[5,2,2003,2002,2001],[3,4,2001,2003,2002,-1,2001],[1000,2002,2002,2002],[-1000,2002,2001]]:
    if sim(ops) is not None: add(arr(ops))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 200), random.randint(200, 500) if random.random() < 0.05 else 60])
    ops = []
    st = 0
    w = random.choice([(5, 2, 2, 2), (3, 1, 1, 3), (6, 1, 1, 1)])
    while len(ops) < n:
        c = random.choices(['num', 'plus', 'dbl', 'can'], weights=w)[0]
        if c == 'num': o = random.randint(-1000, 1000) if random.random() < 0.7 else random.randint(-9, 9)
        elif c == 'plus': o = 2001
        elif c == 'dbl': o = 2002
        else: o = 2003
        t = ops + [o]
        if sim(t) is not None: ops = t
    add(arr(ops))

print(json.dumps(tests))
