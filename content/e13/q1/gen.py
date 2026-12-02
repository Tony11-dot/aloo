import json, random
random.seed(1301)
INT_MAX = 2**31 - 1
tests = ["0", "7", "10", "20", "11", "100", "101", "110", "102", "120", "201", "210", "3021", "9", "90", "900",
         "1000000000", "2000000000", "2147483647", "2147483640", "2100000000", "1111111111", "2111111110",
         "987654321", "123456789", "1023456789", "1987654320", "999999999", "909090909", "500000005",
         "1234", "4321", "5050", "7700", "1999999999", "2000000001", "1000000001", "1010101010"]
while len(tests) < 200:
    k = random.random()
    L = random.randint(1, 10)
    if k < 0.4:  # plenty of zeros, so the leading-digit rule matters
        digits = [random.choice('0000123456789') for _ in range(L)]
    elif k < 0.6:  # few distinct digits, repeated
        pool = random.sample('0123456789', random.randint(1, 3))
        digits = [random.choice(pool) for _ in range(L)]
    elif k < 0.8:
        digits = [random.choice('0123456789') for _ in range(L)]
    else:
        digits = list(str(random.randint(1, INT_MAX)))
    if all(d == '0' for d in digits):
        continue
    while digits[0] == '0':
        random.shuffle(digits)
    s = ''.join(digits)
    if int(s) <= INT_MAX and s not in tests:
        tests.append(s)
assert all(0 <= int(t) <= INT_MAX and str(int(t)) == t for t in tests)
print(json.dumps(tests))
