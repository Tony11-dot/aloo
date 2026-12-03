import json, random
random.seed(3403)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([8,3,10,6]), A([1,1]), A([-5,5]), A([5,-5]), A([1000000,-1000000]), A([-1000000,1000000,-1000000]), A([0,0,0]), A([1,2,3]), A([3,2,1]), A([1,5,9,2]), A([9,5,1,100]), A([4,9]), A([9,4]), A([7,7,100])]
def rnd():
    n = random.randint(2, random.choice([4, 10, 40, 200, 1000]))
    r = random.choice([5, 100, 1000000])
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
