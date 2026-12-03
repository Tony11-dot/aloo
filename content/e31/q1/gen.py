import json, random
random.seed(3101)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [1,2,9,10,11,12,20,22,99,100,101,110,111,150,999,1000,1001,9999,10000,9989,5005,5006,1221,1111]]
def rnd():
    return str(random.choice([random.randint(1, 30), random.randint(1, 1000), random.randint(1, 10000), random.randint(9000, 10000)]))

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
