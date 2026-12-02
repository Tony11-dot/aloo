import json, random
random.seed(2201)
LIMIT = 10**18
tests = ["0", "7", "10", "11", "100", "5115", "1223334", "9080706", "1234567890", "9876543210",
         "1000000000000000000", "999999999999999999", "112233", "332211", "1010101", "2020202020",
         "90909", "123456789987654321", "555444", "444555", "98", "89", "100000000000000000",
         "111111111111111110", "900000000000000009", "102030405060708090", "8", "88", "80", "808",
         "1001", "12121", "21212", "3000000000", "4294967296", "2147483648", "987654321012345678",
         "112222333344445555", "5555444433332222", "10000000001"]
tests = [t for t in tests if int(t) <= LIMIT]

def no_lead_zero(ds):
    if ds[0] == '0':
        nz = [i for i, c in enumerate(ds) if c != '0']
        if not nz:
            return None
        i = random.choice(nz)
        ds[0], ds[i] = ds[i], ds[0]
    return ''.join(ds)

while len(tests) < 200:
    kind = random.random()
    if kind < 0.35:    # skewed digits: a few favourite digits dominate
        favs = random.sample('0123456789', random.randint(1, 3))
        L = random.randint(2, 19)
        ds = [random.choice(favs) if random.random() < 0.6 else random.choice('0123456789') for _ in range(L)]
        s = no_lead_zero(ds)
    elif kind < 0.65:  # exact ties between two or three digits
        tied = random.sample('0123456789', random.randint(2, 3))
        c = random.randint(1, 5)
        ds = [d for d in tied for _ in range(c)]
        others = [d for d in '0123456789' if d not in tied]
        ds += [random.choice(others) for _ in range(random.randint(0, c - 1) if c > 1 else 0)]
        ds = ds[:19]
        random.shuffle(ds)
        s = no_lead_zero(ds)
    elif kind < 0.85:  # uniform big numbers (do not fit in int)
        s = str(random.randint(10**9, LIMIT))
    else:              # small numbers
        s = str(random.randint(0, 99999))
    if s is not None and int(s) <= LIMIT and s not in tests:
        tests.append(s)
print(json.dumps(tests))
