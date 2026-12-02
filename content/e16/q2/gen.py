import json, random
random.seed(1602)
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
def answer(s):
    a = sum(1 for i, c in enumerate(s) if c != '01'[i % 2])
    return min(a, len(s) - a)
tests = [fmt("0110101"), fmt("000"), fmt("0101"), fmt("0"), fmt("1"), fmt("00"), fmt("11"), fmt("01"), fmt("10"),
         fmt("0110"), fmt("1001"), fmt("0011"), fmt("1100"), fmt("111"), fmt("0000"), fmt("1111111"), fmt("0100"),
         fmt("1011"), fmt("0111"), fmt("1000"), fmt("00110011"), fmt("1010101010"), fmt("0" * 2000), fmt("1" * 2000),
         fmt("01" * 1000), fmt("1" + "01" * 999 + "0"), fmt("0" * 1000 + "1" * 1000), fmt("10" * 500 + "01" * 500),
         fmt("00" + "10" * 999)]
zero = sum(1 for t in tests if answer(t.split('\n')[1].replace(' ', '')) == 0)
while len(tests) < 200:
    r = random.random()
    if r < 0.5:
        n = random.randint(2, 30)
    elif r < 0.9:
        n = random.randint(30, 300)
    else:
        n = random.randint(300, 2000)
    k = random.random()
    if k < 0.35:  # alternating with a few flips (sometimes starting with a "wrong" first char)
        s = list(random.choice(['01', '10']) * n)[:n]
        for _ in range(random.randint(0, max(1, n // 6))):
            i = random.randrange(n)
            s[i] = '1' if s[i] == '0' else '0'
        s = ''.join(s)
    elif k < 0.6:  # blocks of equal characters
        s = ''
        while len(s) < n:
            s += random.choice('01') * random.randint(1, 6)
        s = s[:n]
    elif k < 0.75:  # mostly one character
        c = random.choice('01')
        s = ''.join(c if random.random() < 0.8 else '10'[int(c)] for _ in range(n))
    else:
        s = ''.join(random.choice('01') for _ in range(n))
    if answer(s) == 0:
        if zero >= 14:
            continue
        zero += 1
    t = fmt(s)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
