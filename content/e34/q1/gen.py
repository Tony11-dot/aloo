import json, random
random.seed(3401)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [1,2,3,9,10,11,19,20,99,100,101,999,1000,9999,10000,9998,5000]]
def rnd():
    return str(random.choice([random.randint(1, 40), random.randint(1, 1000), random.randint(1, 10000), random.randint(9000, 10000)]))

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
