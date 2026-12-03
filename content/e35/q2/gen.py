import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3521)
def special(d):
    while True:
        ds = list(range(d)); random.shuffle(ds)
        if d > 1 and ds[0] == 0: continue
        v = int(''.join(map(str, ds)))
        if v <= IMAX: return v
for v in [0, 1, 9, 10, 11, 12, 20, 21, 100, 102, 120, 201, 210, 123, 1023, 3210, 2103, 123450, 1023456789, 987654321,
          98765432, IMAX, 1000000000, 1023456798, 1203, 1230, 321, 4321, 2, 5, 99, 1000]:
    add(str(v))
while len(tests) < 205:
    r = random.random(); d = random.choice([3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10])
    if r < 0.80:
        v = special(d)
    elif r < 0.93:
        s = list(str(special(d))); s[random.randrange(d)] = random.choice('0123456789')
        if s[0] == '0': continue
        v = int(''.join(s))
    else:
        d2 = random.randint(1, 10)
        v = random.randint(10 ** (d2 - 1) if d2 > 1 else 0, 10 ** d2 - 1)
    if v <= IMAX: add(str(v))

print(json.dumps(tests))
