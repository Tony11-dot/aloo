import json, random
random.seed(3402)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
Lw = 'abcdefghijklmnopqrstuvwxyz'
edge = [A(list(x)) for x in ['a','ab','ba','aa','ac','abdcc','ace','abab','az','yz','abcdefg','gfedcba','aabbcc']]
def rnd():
    n = random.randint(1, random.choice([6, 20, 60, 300, 1000]))
    k = random.random()
    if k < 0.5:
        pool = random.choice(['abc', 'abcd', 'xyz', 'abcde'])
        return A([random.choice(pool) for _ in range(n)])
    a = [random.choice(Lw)]
    for _ in range(n - 1):
        r = random.random()
        c = ord(a[-1]) - 97
        if r < 0.5:
            c = min(25, max(0, c + random.choice([-1, 1])))
        elif r < 0.65:
            c = c
        else:
            c = random.randrange(26)
        a.append(Lw[c])
    return A(a)

tests = []
for e in edge:
    if e not in tests:
        tests.append(e)
tries = 0
while len(tests) < 200 and tries < 50000:
    tries += 1
    s = rnd()
    if s not in tests:
        tests.append(s)
print(json.dumps(tests))
