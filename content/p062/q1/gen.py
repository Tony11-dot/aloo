import json, random
random.seed(106201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

P = {'(': ')', '[': ']', '{': '}'}
def bal(k):
    if k == 0: return ''
    i = random.randint(0, k - 1); o = random.choice('([{')
    return o + bal(i) + P[o] + bal(k - 1 - i)
def chars(t): return f"{len(t)}\n{' '.join(t)}"
import sys
sys.setrecursionlimit(100000)
for t in ['()', '([]){}', '([)]', '(', ')', '((', '))', '()[]{}', '{[]}', '{[}]', '][', '(()', '())', '[' * 5000 + ']' * 5000, '()' * 5000, '(' * 10000, '[' * 4999 + ')' + ']' * 5000, '{' * 5000 + ']' * 5000]:
    add(chars(t))
while len(tests) < 200:
    k = random.choice([1, 2, 3, 5, 10, 50, 300, 2000])
    t = list(bal(k)) if k < 400 else list(''.join(bal(30) for _ in range(k // 30)))
    r = random.random()
    if r < 0.4 and len(t) > 1:
        i = random.randrange(len(t)); t[i] = random.choice('()[]{}')
    elif r < 0.55 and len(t) > 1:
        i = random.randrange(len(t) - 1); t[i], t[i + 1] = t[i + 1], t[i]
    elif r < 0.65:
        t.insert(random.randrange(len(t) + 1), random.choice('()[]{}'))
    add(chars(''.join(t)[:10000]))

print(json.dumps(tests))
