import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3821)
for v in [7, 99, 199, 0, 5, 9, 10, 11, 19, 38, 100, 1000, 10000, 1999999999, 2147483647, 999999999, 1000000000,
          189, 599, 99999, 1099, 28, 55, 91, 109, 1009, 12345, 99999999]:
    add(str(v))
while len(tests) < 205:
    d = random.choice([1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9, 10])
    v = random.randint(10 ** (d - 1) if d > 1 else 0, 10 ** d - 1)
    if random.random() < 0.3:
        s = ''.join(random.choice('0019') for _ in range(d)); s = '1' + s[1:]
        v = int(s)
    if v <= IMAX: add(str(v))

print(json.dumps(tests))
