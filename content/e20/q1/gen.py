import json, random
random.seed(2001)
B = 10**18
def fmt(n, k): return f"{n} {k}"
tests = [fmt(0, 0), fmt(5, 0), fmt(10, 1), fmt(10, 0), fmt(19, 1), fmt(91, 1), fmt(991, 1), fmt(919, 1),
         fmt(100, 1), fmt(100, 2), fmt(B, 0), fmt(B, 1), fmt(B, 18), fmt(10**18 - 1, 9), fmt(123456789, 4),
         fmt(987654321, 4), fmt(2931, 1), fmt(1432219, 3), fmt(10200, 2), fmt(1111111, 3), fmt(9090909, 3),
         fmt(5432112345, 5), fmt(12, 1), fmt(21, 1), fmt(4294967296, 0), fmt(918273645546372819, 9),
         fmt(100000000000000009, 1), fmt(989898989898989898, 9), fmt(123123123123123123, 6),
         fmt(777777777777777777, 17), fmt(10101010101, 5), fmt(999999999999999998, 1), fmt(899999999999999999, 1),
         fmt(123456789012345678, 3), fmt(998877665544332211, 8), fmt(112233445566778899, 8), fmt(3000000000, 9),
         fmt(2147483648, 0), fmt(9876543210, 0), fmt(1000000001, 9), fmt(1000000001, 1)]
while len(tests) < 200:
    r = random.random()
    if r < 0.35:
        L, digits = random.randint(1, 18), '0123456789'
    elif r < 0.55:  # few distinct digits: many equal maxima
        L, digits = random.randint(2, 18), ''.join(random.sample('0123456789', random.randint(2, 3)))
    elif r < 0.7:  # many zeros
        L, digits = random.randint(2, 18), '00000123456789'
    else:  # long results (more than 9 kept digits)
        L, digits = random.randint(12, 18), '0123456789'
    s = str(random.randint(1, 9)) + ''.join(random.choice(digits) for _ in range(L - 1))
    if r >= 0.7:
        k = random.randint(0, L - 10)
    else:
        k = random.choice([random.randint(0, L - 1), random.randint(0, L - 1), 1, L - 1, L // 2])
    k = max(0, min(k, L - 1))
    t = fmt(int(s), k)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
