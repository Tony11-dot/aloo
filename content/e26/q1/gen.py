import json, random
random.seed(2601)
tests = ["13", "255", "0", "5", "1", "2", "3", "4", "6", "7", "8", "11", "14", "15", "16", "2147483647", "2147483646", "1073741824", "1073741823", "2147483644",
         "1023", "1024", "1022", "1021", "1019", "2013265920", "2146435072", "1431655765", "715827882", "100", "1000000", "999999999"]
while len(tests) < 205:
    k = random.random()
    if k < 0.3: v = random.randint(0, 64)
    elif k < 0.6: v = random.randint(0, 2**random.randint(1, 31) - 1)
    else:
        bits = ''.join(random.choice(['1' * random.randint(1, 6), '0' * random.randint(1, 4)]) for _ in range(random.randint(1, 8)))
        v = int(bits, 2) if len(bits) < 31 else 0
    t = str(v)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
