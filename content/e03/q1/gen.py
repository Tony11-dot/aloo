import json, random
random.seed(2301)
INT_MAX = 2147483647

def digits_with_sum(h, s):
    # h random digits (0..9) whose sum is s (requires 0 <= s <= 9h)
    ds = [0] * h
    for _ in range(s):
        i = random.choice([j for j in range(h) if ds[j] < 9])
        ds[i] += 1
    return ds

def balanced(d):
    h = d // 2
    while True:
        if h == 0:
            return random.randint(0, 9)
        left = [random.randint(1, 9)] + [random.randint(0, 9) for _ in range(h - 1)]
        right = digits_with_sum(h, sum(left)) if sum(left) <= 9 * h else None
        if right is None:
            continue
        mid = [random.randint(0, 9)] if d % 2 else []
        v = int(''.join(map(str, left + mid + right)))
        if v <= INT_MAX:
            return v

def tricky(d):
    # odd length with left = right + middle (wrong if the middle joins the right half),
    # or a balanced number with one digit changed by one
    h = d // 2
    while True:
        if d % 2 == 1 and h > 0 and random.random() < 0.5:
            mid = random.randint(1, 9)
            right = [random.randint(0, 9) for _ in range(h)]
            s = sum(right) + mid
            if s > 9 * h or s == 0:
                continue
            left = digits_with_sum(h, s)
            if left[0] == 0:
                continue
            v = int(''.join(map(str, left + [mid] + right)))
        else:
            s = list(str(balanced(d)))
            i = random.randrange(len(s))
            c = int(s[i]) + random.choice([-1, 1])
            if not 0 <= c <= 9 or (i == 0 and c == 0):
                continue
            s[i] = str(c)
            v = int(''.join(s))
        if v <= INT_MAX:
            return v

def rand_num():
    d = random.randint(1, 10)
    return random.randint(10 ** (d - 1) if d > 1 else 0, min(INT_MAX, 10 ** d - 1))

def fmt(vals): return f"{len(vals)}\n{' '.join(map(str, vals))}"

tests = [fmt([2341, 52934, 1240]), fmt([7, 10, 11, 909]), fmt([1000000001, 2147483647]), fmt([0]), fmt([9]), fmt([10]),
         fmt([2147483647]), fmt([2147447412]), fmt([1000000000]), fmt([1999999999]), fmt([1234554321]), fmt([2000000002]),
         fmt(list(range(10))), fmt([11 * i for i in range(1, 10)]), fmt([10, 21, 32, 43, 54, 65, 76, 87, 98]),
         fmt([101, 121, 191, 909, 999, 110, 102, 201]), fmt([1001, 1010, 1100, 1210, 2101, 9009, 9090]),
         fmt([12321, 12021, 12921, 13221, 12312]), fmt([123321, 123312, 321123, 100001, 100010]),
         fmt([1230, 4512, 3003, 3030]), fmt([90009, 90090, 99099, 98189]), fmt([1203021]), fmt([1234567]),
         fmt([2147483647, 2147400000, 1111111111, 1111111112])]
while len(tests) < 200:
    t = random.choice([1, 1, 2, 3, 4, 5, 6, 8, 10])
    vals = []
    for _ in range(t):
        r = random.random()
        d = random.randint(2, 10)
        if r < 0.45:
            vals.append(balanced(d))
        elif r < 0.8:
            vals.append(tricky(d))
        else:
            vals.append(rand_num())
    s = fmt(vals)
    if s not in tests:
        tests.append(s)
print(json.dumps(tests))
