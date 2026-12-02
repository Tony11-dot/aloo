import json, random
random.seed(101)
tests = ["0", "9", "10", "99", "121", "212", "131", "100", "909", "1000000000000000000",
         "999999999999999999", "1527381", "12345", "54321", "1919191919191919", "8989898989898989",
         "1221", "12121", "120", "3530", "4000000000000000004", "102030405060708090"]
tests = [t for t in tests if int(t) <= 10**18]
while len(tests) < 200:
    kind = random.random()
    if kind < 0.3:
        L = random.randint(1, 19)
        s = str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(L - 1))
    elif kind < 0.6:  # zig-zag digits to create many peaks
        L = random.randint(3, 18)
        s = ''.join(str(random.choice([random.randint(5, 9), random.randint(0, 4)]) if i % 2 else random.randint(1, 4)) for i in range(L))
        s = s.lstrip('0') or '0'
    elif kind < 0.8:  # plateaus (equal neighbours must NOT count)
        L = random.randint(3, 18)
        s = str(random.randint(1, 9)) + ''.join(random.choice('5566') for _ in range(L - 1))
    else:
        s = str(random.randint(0, 10**18))
    if int(s) <= 10**18 and s not in tests:
        tests.append(s)
print(json.dumps(tests))
