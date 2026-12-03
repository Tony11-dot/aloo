import json, random
random.seed(3103)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
edge = [AX([10,4,7,15],8), AX([2,6],4), AX([6,2],4), AX([5],100), AX([5],-100), AX([-3,3],0), AX([3,-3],0), AX([1000000,-1000000],0), AX([7,7,7],7), AX([1,2,3],10), AX([1,2,3],-10), AX([4,8],6), AX([-5,-1],-3)]
def rnd():
    n = random.randint(1, random.choice([4, 10, 40, 200, 1000]))
    r = random.choice([10, 100, 1000000])
    a = [random.randint(-r, r) for _ in range(n)]
    x = random.randint(-r, r)
    if random.random() < 0.3 and n >= 2:
        d = random.randint(1, max(1, r // 2))
        a[0] = x - d
        a[-1] = x + d
        if random.random() < 0.5:
            a[0], a[-1] = a[-1], a[0]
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
