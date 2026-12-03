import json, random
random.seed(2801)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [0,1,7,9,10,100,120,1200,1000000000,999999999,123456789,100000001,12,21,505,9000,1230,10203040]]
def rnd():
    L = random.randint(1, 9)
    s = ''.join(random.choice(random.choice(['0123456789','00012','0123456789','9'])) for _ in range(L))
    if random.random() < 0.25:
        s = s + '0' * random.randint(1, 3)
    v = int(s)
    return str(v if v <= 10**9 else v % 10**9)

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
