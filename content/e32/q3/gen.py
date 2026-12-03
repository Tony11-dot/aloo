import json, random
random.seed(3203)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([5]), A([1,1,2,5,5,5,9]), A([3,3,3]), A([-4,0,7]), A([1,2]), A([2,2]), A([1,1,2]), A([1,2,2]), A([1,2,3,4,5]), A([0,0,0,0,0,0]), A([-2,-2,-1,-1,0,0])]
def rnd():
    n = random.randint(1, random.choice([4, 10, 40, 200, 1000]))
    r = random.choice([1, 3, 10, 100, 1000])
    return A(sorted(random.randint(-r, r) for _ in range(n)))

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
