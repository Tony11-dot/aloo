import json, random
random.seed(2803)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([7]), A([-3]), A([1,2]), A([2,1]), A([5,5]), A([4,9,2,9,5]), A([-3,-8,-3]), A([1,2,3,4,5]), A([5,4,3,2,1]), A([0,0,0]), A([-1,-2,-3]), A([1,5,5,5,1])]
def rnd():
    n = random.randint(1, random.choice([4, 10, 50, 300, 1000]))
    r = random.choice([3, 20, 1000, 100000])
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
