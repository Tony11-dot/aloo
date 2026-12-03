import json, random
random.seed(3102)
def A(l):
    return str(len(l)) + "\n" + " ".join(str(v) for v in l)
def AX(l, x):
    return A(l) + "\n" + str(x)
L = 'abcdefghijklmnopqrstuvwxyz'
edge = [A(list(x)) for x in ['a','z','zzz','badb','abcdefghijklmnopqrstuvwxyz','zyxwvutsrqponmlkjihgfedcba','thequickbrownfoxjumpsoverthelazydog','thequickbrownfxjumpsoverthelazydog','abcdefghijklmnopqrstuvwxy','bcdefghijklmnopqrstuvwxyz','mm']]
def rnd():
    k = random.randint(1, 26)
    pool = random.sample(L, k)
    n = random.randint(1, random.choice([8, 30, 100, 400]))
    a = [random.choice(pool) for _ in range(n)]
    if random.random() < 0.3:
        a = pool[:] + a
        random.shuffle(a)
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
