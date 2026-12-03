import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3721)
for v in [0, 1, 9, 10, 94, 2024, 7, 153, 370, 371, 407, 1634, 8208, 9474, 9999999, 1000000, 54748, 92727, 93084,
          548834, 1741725, 4210818, 9800817, 9926315, 99, 100, 999, 1000, 10000, 100000, 5555555, 3, 12, 123, 1234,
          12345, 123456, 1234567, 4150, 4151, 8, 11]:
    add(str(v))
while len(tests) < 205:
    d = random.randint(1, 7)
    add(str(random.randint(10 ** (d - 1) if d > 1 else 0, 10 ** d - 1)))

print(json.dumps(tests))
