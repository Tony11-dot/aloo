import json, random
random.seed(3001)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [0,1,7,9,10,11,100,101,234,1050,999999999,111111111,123456789,222222222,20,5000,98765432]]
def rnd():
    L = random.randint(1, 9)
    pool = random.choice(['123456789', '0123456789', '12345', '123456789', '1111112'])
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
