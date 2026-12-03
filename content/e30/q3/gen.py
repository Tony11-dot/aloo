import json, random
random.seed(3003)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([6]), A([5,2,9,4]), A([-3,-8,4]), A([1,1]), A([1000000,-1000000]), A([-1000000,1000000]), A([3,3,3]), A([-5,-2,-9]), A([5,2,9]), A([0]), A([9,2,5]), A([2,9,5,4,3,1,7,8,0,6]), A([4,9,2]), A([2,4,9])]
def rnd():
    n = random.randint(1, random.choice([4, 10, 50, 300, 1000]))
    r = random.choice([5, 100, 1000000])
    lo = random.choice([-r, 0, 1, -r])
    return A([random.randint(lo, r) for _ in range(n)])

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
