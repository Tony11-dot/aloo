import json, random
random.seed(105001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

import re
def ev(e):
    t = re.findall(r'\d+|[+\-*/]', e)
    vals = [int(t[i]) for i in range(0, len(t), 2)]; ops = [t[i] for i in range(1, len(t), 2)]
    total = 0; sign = 1; cur = vals[0]
    for o, v in zip(ops, vals[1:]):
        if o == '*': cur *= v
        elif o == '/':
            if v == 0: return None
            cur //= v
        else:
            total += sign * cur; sign = 1 if o == '+' else -1; cur = v
        if abs(cur) > 2**31 - 1 or abs(total) > 2**31 - 1: return None
    total += sign * cur
    return total if abs(total) <= 2**31 - 1 else None
def fmt(e): return f"{len(e)}\n{' '.join(e)}"
for e in ["3+2*2", "14-3/2", "7", "0", "9999", "1+1", "2*3*4", "100/7/2", "1-1-1", "8/3*3", "5-8/3", "0*5+3", "1+2*3-4/2", "9999*9999", "10-2*3+4"]:
    if ev(e) is not None: add(fmt(e))
while len(tests) < 200:
    m = random.choice([1, 2, 3, 4, 5, 6, 8, 12, 18])
    parts = []
    for i in range(m):
        d = random.choice([1, 1, 1, 2, 2, 3, 4])
        v = random.randint(0, 10 ** d - 1)
        parts.append(v)
    ops = [random.choice("+-*/") for _ in range(m - 1)]
    for i, o in enumerate(ops):
        if o == "/" and parts[i + 1] == 0: parts[i + 1] = random.randint(1, 9)
    e = str(parts[0]) + "".join(o + str(v) for o, v in zip(ops, parts[1:]))
    if len(e) <= 100 and ev(e) is not None: add(fmt(e))

print(json.dumps(tests))
