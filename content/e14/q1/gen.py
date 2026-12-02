import json, random
random.seed(1401)
LIMIT = 10**18
EVEN, ODD = '02468', '13579'
def answer(s):
    for i in range(1, len(s)):
        if int(s[i]) % 2 == int(s[i - 1]) % 2:
            return i + 1
    return 0
def alternating(L, first=None):
    s = first or random.choice('123456789')
    while len(s) < L:
        s += random.choice(ODD if int(s[-1]) % 2 == 0 else EVEN)
    return s
tests = ["0", "7", "10", "11", "12", "20", "21", "22", "101", "1001", "3816", "12245", "1357", "2468", "290",
         "1000000000000000000", "999999999999999999", "101010101010101010", "123456789012345678",
         "121212121212121211", "212121212121212122", "987654321098765432", "987654321098765433",
         "898989898989898989", "112121212121212121", "1212121212121212", "1232", "1223", "1233", "5050505055",
         "909090909090909090", "100000000000000001", "123456789123456789"]
alt_count = sum(1 for t in tests if answer(t) == 0)
while len(tests) < 200:
    k = random.random()
    if k < 0.55:  # alternate up to position p, then break, then a random tail
        L = random.randint(2, 18)
        p = random.randint(2, L)
        s = alternating(p - 1)
        s += random.choice(EVEN if int(s[-1]) % 2 == 0 else ODD)
        tail = random.choice(['random', 'alternating'])
        while len(s) < L:
            if tail == 'random':
                s += random.choice('0123456789')
            else:
                s += random.choice(ODD if int(s[-1]) % 2 == 0 else EVEN)
    elif k < 0.7:  # fully alternating
        s = alternating(random.randint(1, 18))
    elif k < 0.85:  # alternating except near the end
        L = random.randint(3, 18)
        s = alternating(L)
        i = random.randint(max(1, L - 3), L - 1)
        s = s[:i] + random.choice(EVEN if int(s[i - 1]) % 2 == 0 else ODD) + s[i + 1:]
    else:
        s = str(random.randint(0, LIMIT))
    if int(s) > LIMIT or s in tests:
        continue
    if answer(s) == 0:
        if alt_count >= 36:
            continue
        alt_count += 1
    tests.append(s)
assert all(str(int(t)) == t and int(t) <= LIMIT for t in tests)
print(json.dumps(tests))
