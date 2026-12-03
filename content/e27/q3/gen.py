import json, random
random.seed(2703)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([8]), A([0]), A([-5]), A([1,2]), A([1,2,3]), A([1000,-1000,1000]), A([5,5,5,5]), A([-1,-1]), A([0,7,0,7,0]), A([3,10,4,7,5])]
def rnd():
    n = random.randint(1, random.choice([4, 10, 50, 300, 1000]))
    r = random.choice([5, 50, 1000])
    return A([random.randint(-r, r) for _ in range(n)])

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
