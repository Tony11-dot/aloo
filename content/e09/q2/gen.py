import json, random, string
random.seed(9202)
D, L = string.digits, string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"

def build(n_runs, max_len, letters_between=(1, 3), start_digit=None, end_digit=None):
    a = []
    if start_digit is False or (start_digit is None and random.random() < 0.5):
        a += [random.choice(L) for _ in range(random.randint(*letters_between))]
    for r in range(n_runs):
        if r:
            a += [random.choice(L) for _ in range(random.randint(*letters_between))]
        first = random.choice(D if random.random() < 0.8 else "0")
        a += [first] + [random.choice(D) for _ in range(random.randint(1, max_len) - 1)]
    if end_digit is False or (end_digit is None and random.random() < 0.5):
        a += [random.choice(L) for _ in range(random.randint(*letters_between))]
    return a

tests = [fmt(list("a12b300c7")), fmt(list("x005y0")), fmt(list("cat")), fmt(['7']), fmt(['q']), fmt(['0']),
         fmt(list("999999")), fmt(list("000000")), fmt(list("000001")), fmt(list("100000")), fmt(list("a999999")),
         fmt(list("999999a")), fmt(list("1a2b3c4")), fmt(list("12ab34")), fmt(list("z9z9z9z")), fmt(list("10a01")),
         fmt(list("abc123")), fmt(list("123abc")), fmt(list("a0b0c0")), fmt(list("999999a" * 142 + "999999")),
         fmt(list("1a" * 500)), fmt(list(L * 38 + "abcdefghijkl")), fmt(list("0123456789"[i % 6] for i in range(6)))]
while len(tests) < 205:
    r = random.random()
    if r < 0.35:
        a = build(random.randint(1, 4), random.randint(1, 3))
    elif r < 0.60:
        a = build(random.randint(1, 12), 6)
    elif r < 0.75:   # numbers at both edges of the array
        a = build(random.randint(1, 6), random.randint(1, 6), start_digit=True, end_digit=True)
    elif r < 0.85:   # single letters between numbers
        a = build(random.randint(2, 30), random.randint(1, 6), letters_between=(1, 1))
    else:            # long arrays
        a = build(random.randint(20, 120), 6, letters_between=(1, 6))
    if len(a) <= 1000:
        t = fmt(a)
        if t not in tests: tests.append(t)
print(json.dumps(tests))
