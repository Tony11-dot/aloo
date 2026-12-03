import json, random
random.seed(2702)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
L = 'abcdefghijklmnopqrstuvwxyz'
edge = [A(list(x)) for x in ['a','b','u','aeiou','bcdfg','uuuu','zu','ua','xyz','eioua']]
def rnd():
    n = random.randint(1, random.choice([6, 20, 60, 300]))
    pool = random.choice([L, 'aeiou', 'aeioubcd', 'bcdfghjklmnpqrstvwxyz', L])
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
