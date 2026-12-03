import json, random
random.seed(2902)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [AX([4,7,4,1,4],4), AX([1,2,3],5), AX([-1,-1],-1), AX([0],0), AX([5],4), AX([5],5), AX([3,3,3,3],3), AX([1,2,3,2,1],2), AX([2,1],2), AX([1,2],2)]
def rnd():
    n = random.randint(1, random.choice([5, 12, 60, 300, 1000]))
    r = random.choice([2, 5, 30, 1000])
    a = [random.randint(-r, r) for _ in range(n)]
    x = random.choice(a) if random.random() < 0.8 else random.randint(-r, r)
    return AX(a, x)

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
