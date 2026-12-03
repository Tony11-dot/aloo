import json, random
random.seed(2903)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [A([9]), A([1,2,2,5]), A([3,4,2]), A([1,1]), A([2,1]), A([1,2]), A([5,5,5,5]), A([1,2,3,4,0]), A([0,1,2,3,4]), A([-3,-3,-2]), A([4,3,2,1]), A([1,3,2,4,5]), A([5,6,1,8,2])]
def rnd():
    n = random.randint(1, random.choice([4, 10, 50, 300, 1000]))
    r = random.choice([2, 5, 100, 1000])
    a = sorted(random.randint(-r, r) for _ in range(n))
    k = random.random()
    if k < 0.2:
        pass
    elif k < 0.5 and n >= 2:
        i = random.randint(0, n - 2)
        a[i], a[i + 1] = a[i + 1], a[i]
    elif k < 0.8:
        for _ in range(random.randint(1, 3)):
            a[random.randrange(n)] = random.randint(-r, r)
    else:
        a = [random.randint(-r, r) for _ in range(n)]
    return A(a)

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
