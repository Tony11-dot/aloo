import json, random
random.seed(1201)
LIMIT = 10**18
tests = ["0", "7", "10", "11", "100", "101", "110", "1000", "1122", "2211", "1221", "12345",
         "9998", "8999", "1222", "2221", "11122", "11222", "1213141516", "777", "100000",
         "1000000000000000000", "999999999999999999", "111111111111111111", "123456789123456789",
         "999999999999999998", "899999999999999999", "100000000000000001", "110000000000000000",
         "112233445566778899", "998877665544332211", "1112223334445556", "5555555555555555",
         "121212121212121212", "100000000000000000"]
def runs_number():
    # concatenate runs of random lengths, so the answer varies a lot
    s = ''
    L = random.randint(2, 18)
    while len(s) < L:
        d = random.choice('0123456789')
        if s and s[-1] == d:
            continue
        s += d * random.randint(1, random.choice([2, 3, 5, 9]))
    s = s[:L]
    return s.lstrip('0') or '0'
while len(tests) < 200:
    k = random.random()
    if k < 0.45:
        s = runs_number()
    elif k < 0.6:  # the longest run is at the very beginning (most significant digits)
        L = random.randint(3, 17)
        d = random.choice('123456789')
        r = random.randint(2, 6)
        rest = ''.join(random.choice('0123456789') for _ in range(L - r))
        s = d * r + rest
    elif k < 0.7:  # the longest run is at the very end
        L = random.randint(3, 17)
        d = random.choice('0123456789')
        r = random.randint(2, 6)
        s = str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(L - r - 1)) + d * r
    elif k < 0.85:  # two digits only: many runs
        a, b = random.sample('0123456789', 2)
        L = random.randint(2, 18)
        s = (random.choice('123456789') + ''.join(random.choice(a + b) for _ in range(L - 1)))
    else:
        s = str(random.randint(0, LIMIT))
    if int(s) <= LIMIT and s not in tests:
        tests.append(s)
assert all(int(t) <= LIMIT and str(int(t)) == t for t in tests)
print(json.dumps(tests))
