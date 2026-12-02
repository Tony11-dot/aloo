import json, random
random.seed(10101)
N = 250_000
tests = ["10 2", "100 7", "250000 2", "0 2", "0 9", "1 2", "1 9", "2 2", "3 2", "8 9", "9 9", "10 9", "81 9", "80 9",
         "1023 2", "1024 2", "131071 2", "131072 2", "250000 3", "250000 4", "250000 5", "250000 6", "250000 7",
         "250000 8", "250000 9", "249999 2", "177147 3", "177146 3", "65535 4", "65536 4", "15625 5", "15624 5",
         "46656 6", "117649 7", "32768 8", "59049 9", "59048 9", "6 3", "26 3", "511 8", "512 8", "7 8", "12345 6",
         "100000 2", "200000 2", "524 2"]
while len(tests) < 205:
    b = random.randint(2, 9)
    r = random.random()
    if r < 0.25:
        n = random.randint(0, 100)
    elif r < 0.45:
        n = random.randint(0, 5000)
    elif r < 0.80:
        n = random.randint(1000, N)
    else:            # around powers of b: carries in the representation
        p = b ** random.randint(1, 17)
        n = p + random.choice([-1, 0, 1])
    t = f"{n} {b}"
    if 0 <= n <= N and t not in tests:
        tests.append(t)
print(json.dumps(tests))
