import json, random
random.seed(3902)
tests = []
def add(x):
    t = str(x)
    if t not in tests: tests.append(t)
for x in [1234, 1203, 808, 75, 10, 11, 99, 12, 21, 90, 100, 101, 110, 999, 1000, 1001, 1010, 1100, 1111, 9999, 1000000,
          100000001, 100000000, 999999999, 123456789, 987654321, 10000, 100000, 1000000000 // 10, 120, 102, 909, 990,
          505, 5005, 50005, 1200, 2001, 2000, 4004, 12000, 100100, 10101, 7007007, 123123, 456456, 98, 89, 19, 91,
          300, 3003, 30303, 100000009, 900000001, 910000009, 123450, 654321, 100099, 1099, 1009, 10099]:
    add(x)
while len(tests) < 205:
    d = random.choice([2, 3, 3, 4, 4, 5, 6, 7, 8, 9, 9])
    r = random.random()
    if r < 0.35:
        digs = [random.choice("0012") for _ in range(d)]
    elif r < 0.6:
        digs = [random.choice("0123456789") for _ in range(d)]
    else:
        # plant a zero-led second part or a near-equal split
        k = random.randint(1, d - 1)
        left = [random.choice("123456789") for _ in range(k)]
        right = ["0"] * random.randint(0, d - k - 1)
        right += [random.choice("123456789") for _ in range(d - k - len(right))]
        if random.random() < 0.4:
            left = (left + right)[:k] if len(right) >= k else left
        digs = left + right
    if digs[0] == "0": digs[0] = str(random.randint(1, 9))
    add(int("".join(digs)))
print(json.dumps(tests))
