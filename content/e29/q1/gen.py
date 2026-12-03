import json, random
random.seed(2901)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [0,1,9,10,19,90,100,1000000000,999999999,123456789,987654321,5000,2000,11111,70000007,8,12345,54321]]
def rnd():
    L = random.randint(1, 9)
    pool = random.choice(['0123456789', '012345', '0123', '0123456789', '56789'])
    return str(int(''.join(random.choice(pool) for _ in range(L))))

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
