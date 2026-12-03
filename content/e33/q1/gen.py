import json, random
random.seed(3301)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [0,1,9,10,1223,1023456789,2000000000,1999999999,1234567890,987654321,111,1000,123456789,2147483647 - 147483647, 1203456789, 1023456780]]
def rnd():
    L = random.randint(1, 10)
    k = random.randint(1, 10)
    pool = random.sample('0123456789', k)
    s = ''.join(random.choice(pool) for _ in range(L))
    v = int(s)
    return str(v if v <= 2000000000 else v % 2000000000)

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
