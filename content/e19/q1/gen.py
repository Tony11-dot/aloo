import json, random
random.seed(1901)
B = 10**9
tests = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "16", "27", "97", "703", "871", "6171", "77031",
         "113383", "134379", "159487", "626331", "837799", "8400511", "63728127", "670617279", "1000000000",
         "999999999", "536870912", "999999937", "987654321", "123456789", "100000000", "511", "1023",
         "9780657", "716015617", "1431655765", "715827883", "238609294", "477218589", "954437177"]
tests = [t for t in tests if int(t) <= B]
while len(tests) < 200:
    r = random.random()
    if r < 0.2:
        n = random.randint(1, 1000)
    elif r < 0.5:
        n = random.randint(1000, 10**6)
    elif r < 0.75:
        n = random.randint(10**6, B)
    else:  # large odd numbers: 3n + 1 does not fit in an int
        n = random.randrange(715827883, B, 2)
    if str(n) not in tests:
        tests.append(str(n))
print(json.dumps(tests))
