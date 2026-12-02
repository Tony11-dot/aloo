import json, random
random.seed(8101)
MAX = 10**18
tests = ["1236", "4422", "2023", "1", "7", "9", "10", "11", "12", "15", "20", "22", "24", "36", "48", "100", "101",
         "111", "120", "128", "135", "175", "248", "333", "444", "999", "1024", "2520", "5040", "40320", "362880",
         "1000000000000000000", "999999999999999999", "111111111111111111", "222222222222222222", "888888888888888888",
         "123456789012345678", "987654321098765432", "864197532086419753", "248248248248248248", "500000000000000005",
         "4444444444444444", "36363636", "77777777777", "3000000000000000003", "13", "4", "44", "424", "246", "642"]
tests = [t for t in tests if 1 <= int(t) <= MAX]
while len(tests) < 205:
    r = random.random()
    if r < 0.25:      # small numbers
        n = random.randint(1, 10**random.randint(1, 5))
    elif r < 0.45:    # multiples of 2520 = lcm(1..10): many digits divide
        n = 2520 * random.randint(1, 10**random.randint(1, 14))
    elif r < 0.60:    # digits from a small set: repeated digits must each be counted
        digits = random.sample('2345678', random.randint(1, 3))
        n = int(''.join(random.choice(digits) for _ in range(random.randint(2, 18))))
    elif r < 0.75:    # large random numbers
        n = random.randint(10**15, MAX)
    elif r < 0.88:    # numbers ending in a digit that divides the end but not n
        n = random.randint(1, 10**random.randint(3, 17)) * 10 + random.choice([4, 8, 6, 3])
    else:             # sparse digits: many zeros
        L = random.randint(2, 18)
        s = [random.choice('123456789')] + [random.choice('0000000123456789') for _ in range(L - 1)]
        n = int(''.join(s))
    if 1 <= n <= MAX and str(n) not in tests:
        tests.append(str(n))
print(json.dumps(tests))
