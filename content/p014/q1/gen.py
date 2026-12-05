import json, random
random.seed(101401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def rv(x):
    s = str(abs(x))[::-1]
    return int(s) * (-1 if x < 0 else 1)
ed = [0, 1, -1, 9, 10, -10, 100, 120, -120, 123, -123, 1200, -450, 1534236469, 2147483647, -2147483648, 2147483641, -2147483641, 1463847412, 1563847412, -1463847412, -1563847412, 1999999999, -1999999999, 1000000003, 2000000000, 1000000000, 900000009, 1111111111, 2147447412, 1147483647, 463847412, 8463847412 % 2147483647]
for x in ed: add(str(x))
while len(tests) < 200:
    r = random.random()
    if r < 0.4:
        d = random.randint(1, 10)
        x = random.randint(10 ** (d - 1) if d > 1 else 0, min(10 ** d - 1, 2147483647))
    elif r < 0.8:
        t = random.randint(2147483000, 2147483699)     # reversed value close to the int limits
        x = rv(t)
        if abs(x) > 2147483647: continue
    else:
        x = random.randint(1, 2147483647) // 10 ** random.randint(0, 5) * 10 ** random.randint(0, 3)
        if x > 2147483647: continue
    if random.random() < 0.5: x = -x
    add(str(x))

print(json.dumps(tests))
