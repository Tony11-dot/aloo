import json, random
random.seed(3302)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
Lw = 'abcdefghijklmnopqrstuvwxyz'
edge = [A(list(x)) for x in ['a','b','ba','ab','aa','bananas','aei','tea','bcd','bab','uuu','xyzu','abebe']]
def rnd():
    n = random.randint(1, random.choice([6, 20, 60, 300, 1000]))
    pool = random.choice([Lw, 'ab', 'abcde', 'aeioubcd', 'aeiouxyz', Lw])
    return A([random.choice(pool) for _ in range(n)])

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
