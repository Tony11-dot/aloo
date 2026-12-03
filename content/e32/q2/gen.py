import json, random
random.seed(3202)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
Lw = 'abcdefghijklmnopqrstuvwxyz'
edge = [A(list(x)) for x in ['x','ab','aa','aba','abc','abca','abba','racecar','abcba','abcca','aaaaa','abcdefg','xyyx','xyzx']]
def rnd():
    n = random.randint(1, random.choice([6, 20, 60, 300, 1000]))
    pool = random.choice([Lw, 'ab', 'abc', 'abcd', 'xyz'])
    a = [random.choice(pool) for _ in range(n)]
    k = random.random()
    if k < 0.3:
        for i in range(n // 2):
            a[n - 1 - i] = a[i]
        for _ in range(random.randint(0, 2)):
            j = random.randrange(n)
            a[j] = random.choice(pool)
    elif k < 0.5:
        for i in range(n // 2):
            if random.random() < 0.7:
                a[n - 1 - i] = a[i]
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
