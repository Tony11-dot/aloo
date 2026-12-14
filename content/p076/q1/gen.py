import json, random
random.seed(107601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

AL = 'abcdefghijklmnopqrstuvwxyz'
MIX = AL + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
def word(src, lo=1, hi=12): return ''.join(random.choice(src) for _ in range(random.randint(lo, hi)))
def pair():
    r = random.random()
    src = AL if random.random() < 0.7 else MIX
    a = word(src)
    if r < 0.2: return a, a
    if r < 0.4: return a, a + word(src, 1, 5)
    if r < 0.5: return a + word(src, 1, 5), a
    if r < 0.8:
        b = list(a); i = random.randrange(len(b)); b[i] = random.choice(src); return a, ''.join(b)
    return a, word(src)
for t in ["3\nabc abd\nhello hello\nzoo zebra", "2\ncat category\nB a", "1\na a", "1\nab a", "1\na ab", "1\nZ a", "2\nabc abc\nx y"]:
    add(t)
while len(tests) < 200:
    q = random.randint(1, 20)
    add(f"{q}\n" + '\n'.join(' '.join(pair()) for _ in range(q)))

print(json.dumps(tests))
