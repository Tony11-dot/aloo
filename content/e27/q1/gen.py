import json, random
random.seed(2701)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [0,1,2,9,10,20,100,1000000000,999999999,2468,13579,2020,8,5,1000,246802468,123456789,7070707]]
def rnd():
    L = random.randint(1, 9)
    pool = random.choice(['0123456789','02468','0135','0123456789','02468135'])
    s = ''.join(random.choice(pool) for _ in range(L))
    return str(int(s))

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
