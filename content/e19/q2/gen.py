import json, random
random.seed(1902)
LIM = 10**9
def valid(s):
    # every product and every partial sum (left to right) must stay within LIM
    total, sign, term = 0, 1, int(s[0])
    for i in range(1, len(s), 2):
        op, d = s[i], int(s[i + 1])
        if op == '*':
            term *= d
        else:
            total += sign * term
            sign = 1 if op == '+' else -1
            term = d
        if abs(term) > LIM or abs(total) > LIM:
            return False
    return abs(total + sign * term) <= LIM
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
hand = ["7", "0", "2+3*4-1", "9-2*3*4+1", "9*9*9*9*9*9*9*9*9", "1-9*9*9*9*9*9*9*9*9", "0-9", "1+2+3+4+5+6+7+8+9",
        "9-9-9-9", "2*0*5+1", "5-3+1", "5-3-1", "0*0", "3*3", "3-3", "1-2*3+4*5-6*7+8*9", "9-1-1-1-1-1-1-1-1-1",
        "9*9+9*9-9*9*9", "2*" * 28 + "2", "0-" + "2*" * 28 + "2", "8" + "*1" * 49, "1" + "+1" * 49, "9" + "-9" * 49,
        "1*2+3*4-5*6+7*8-9*0", "0+0-0*0", "5*0", "4-8", "6+7*0-2", "9*9*9*9*9*9*9*9*9-9*9*9*9*9*9*9*9*9+1",
        "7*7*7*7*7*7*7*7*7*7-7*7*7*7*7*7*7*7*7*7", "2-3*4*5+6", "1-1*1-1", "0-1-2-3-4-5-6-7-8-9"]
tests = [fmt(s) for s in hand if valid(s)]
assert len(tests) == len(hand)
while len(tests) < 200:
    r = random.random()
    D = random.choice([random.randint(2, 6), random.randint(2, 15), random.randint(10, 50)])
    if r < 0.35:  # mixed
        ops, digits = '+-*', '0123456789'
    elif r < 0.55:  # mostly products of small digits
        ops, digits = '**+-', '0112233'
    elif r < 0.75:  # mostly + and -
        ops, digits = '+--+*', '123456789'
    else:  # many subtractions after products: order of signs matters
        ops, digits = '-*', '23456789'
    s = random.choice('123456789')
    for _ in range(D - 1):
        s += random.choice(ops) + random.choice(digits)
    if valid(s):
        t = fmt(s)
        if t not in tests:
            tests.append(t)
print(json.dumps(tests))
