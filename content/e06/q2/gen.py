import json, random
random.seed(2602)
OPEN, CLOSE = "([{", ")]}"
MATCH = {')': '(', ']': '[', '}': '{'}

def balanced(pairs):
    # a random balanced sequence with the given number of bracket pairs
    out, stack, opened = [], [], 0
    while opened < pairs or stack:
        if opened < pairs and (not stack or random.random() < 0.55):
            c = random.choice(OPEN); out.append(c); stack.append(c); opened += 1
        else:
            out.append(CLOSE[OPEN.index(stack.pop())])
    return out

def is_bal(s):
    st = []
    for c in s:
        if c in OPEN: st.append(c)
        elif not st or st.pop() != MATCH[c]: return False
    return not st

def corrupt(s):
    s = s[:]
    k = random.random()
    if k < 0.25:     # change the type of one bracket
        i = random.randrange(len(s)); grp = OPEN if s[i] in OPEN else CLOSE
        s[i] = random.choice([c for c in grp if c != s[i]])
    elif k < 0.45:   # drop one bracket
        del s[random.randrange(len(s))]
    elif k < 0.6:    # extra bracket somewhere
        s.insert(random.randint(0, len(s)), random.choice(OPEN + CLOSE))
    elif k < 0.8:    # swap two neighbouring closers, e.g. ([)] style crossing
        i = random.randrange(len(s) - 1); s[i], s[i + 1] = s[i + 1], s[i]
    else:            # rotate: a closer moves to the front
        i = random.randrange(len(s)); s = s[i:] + s[:i]
    return s if s else [random.choice(CLOSE)]

def case():
    pairs = random.choice([1, 2, 3, random.randint(2, 8), random.randint(5, 30)])
    s = balanced(pairs)
    return s if random.random() < 0.45 else corrupt(s)

def fmt(cases): return f"{len(cases)}\n" + '\n'.join(f"{len(a)}\n{' '.join(a)}" for a in cases)

hand = [["{[()()]}", "()[]{}", "([)]"], ["(()", "())(", "]", "{}"], ["("], [")"], ["()"], [")("], ["(]"], ["[}"],
        ["(((", ")))"], ["(((())))"], ["([{}])", "([{])}", "({[]})"], ["[[[]]", "[[]]]"], ["{{}}", "{{}"],
        ["()()()()", "(()())", "(()))("], ["(", "[", "{"], ["[(])"], ["{[}]"], ["([]{})", "([]{)}"],
        ["((((((((((", "))))))))))"], ["[]", "]["]]
tests = [fmt([list(s) for s in ss]) for ss in hand]
tests.append(fmt([list("(" * 500 + ")" * 500), list("[" * 500 + "]" * 499 + ")"), list("{}" * 500)]))
tests.append(fmt([balanced(500)]))
tests.append(fmt([list("(" * 1000)]))
while len(tests) < 200:
    cases = [case() for _ in range(random.choice([1, 2, 3, 4, 5, 6]))]
    s = fmt(cases)
    if s not in tests and all(1 <= len(c) <= 1000 for c in cases):
        tests.append(s)
print(json.dumps(tests))
