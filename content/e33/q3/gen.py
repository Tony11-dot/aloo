import json, random
random.seed(3303)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([0]), A([5]), A([-5]), A([3,1,5,2,12]), A([-1,4,2]), A([1,2,4,8,16,32]), A([1,1,2,4,8]), A([0,0,0]), A([0,1]), A([5,5]), A([5,6]), A([-1,-1]), A([-3,-2,-1]), A([1000,1000,1000]), A([1,2,3,4,5,6]), A([10,-5,6,0,2])]
def rnd():
    k = random.random()
    if k < 0.25:
        a = []
        s = 0
        for _ in range(random.randint(1, 10)):
            v = s + random.randint(-1, 3)
            if v > 1000 or v < -1000:
                break
            a.append(v)
            s += v
        if not a:
            a = [1]
        return A(a)
    n = random.randint(1, random.choice([4, 10, 40, 200, 1000]))
    r = random.choice([3, 10, 100, 1000])
    return A([random.randint(-r // 3, r) for _ in range(n)])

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
