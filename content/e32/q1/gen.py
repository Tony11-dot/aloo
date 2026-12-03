import json, random
random.seed(3201)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [str(v) for v in [1,6,7,8,17,20,69,70,77,78,79,80,100,107,700,777,1000,6999,7000,7777,9999,10000,5000]]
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
