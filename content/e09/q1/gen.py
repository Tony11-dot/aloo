import json, random
random.seed(9101)
N = 10**9

def nxt(x): return sum(int(d) ** 2 for d in str(x))
def happy(n):
    while n not in (1, 4):
        n = nxt(n)
    return n == 1

tests = [str(x) for x in [19, 7, 2, 1, 3, 4, 5, 6, 8, 9, 10, 13, 16, 20, 23, 28, 31, 32, 37, 42, 44, 49, 58, 68, 70, 79,
                          82, 86, 89, 91, 94, 97, 100, 130, 145, 356, 700, 1112, 1111111, 78999, 99999, 999999999,
                          1000000000, 1121, 1211, 2111, 10112, 1002011, 110000012, 123456789, 987654321, 111111111, 10000000, 7000000, 3789, 1234567]]
while len(tests) < 205:
    r = random.random()
    if r < 0.25:
        n = random.randint(1, 1000)
    elif r < 0.50:
        n = random.randint(1, N)
    else:            # sample happy numbers on purpose: they are rare (about 1 in 7)
        while True:
            n = random.randint(1, random.choice([1000, 10**6, N]))
            if happy(n):
                break
    if str(n) not in tests:
        tests.append(str(n))
print(json.dumps(tests))
