import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3621)
for v in [0, 1, 9, 10, 11, 12, 100, 101, 1223, 9090909, 123, 321, 1234567890, 2147483647, 1000000000, 999999999,
          1111111111, 1212121212, 2147483640, 1023456789, 5, 77, 90, 909, 1000, 123454321]:
    add(str(v))
while len(tests) < 205:
    d = random.randint(1, 10)
    k = random.randint(1, 10)
    alpha = random.sample('0123456789', k)
    s = ''.join(random.choice(alpha) for _ in range(d))
    if s[0] == '0' and d > 1: continue
    v = int(s)
    if v <= IMAX: add(str(v))

print(json.dumps(tests))
