import json, random
random.seed(2802)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
Lw = 'abcdefghijklmnopqrstuvwxyz'
D = '0123456789_'
edge = [A(list(x)) for x in ['A','Z','a','z','_','AZ','aZ','A_z','0','Az9','ZA','M','AAA','zzz','A1B2C3']]
def rnd():
    n = random.randint(1, random.choice([6, 20, 60, 300]))
    pool = random.choice([U + Lw, U + Lw + D, Lw + D, U, 'AZaz', U + Lw + D])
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
