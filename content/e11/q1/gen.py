import json, random
random.seed(11101)
def t(h1, m1, h2, m2): return f"{h1:02d}:{m1:02d} {h2:02d}:{m2:02d}"
tests = [t(8, 30, 10, 15), t(22, 50, 1, 10), t(13, 0, 12, 59), t(0, 0, 0, 0), t(23, 59, 23, 59), t(23, 59, 0, 0),
         t(0, 0, 23, 59), t(0, 1, 0, 0), t(0, 0, 0, 1), t(12, 0, 0, 0), t(0, 0, 12, 0), t(8, 50, 9, 10), t(9, 10, 8, 50),
         t(10, 59, 11, 0), t(11, 0, 10, 59), t(23, 0, 1, 0), t(1, 0, 23, 0), t(6, 15, 6, 14), t(6, 14, 6, 15),
         t(18, 45, 18, 45), t(12, 30, 12, 29), t(5, 59, 6, 1), t(23, 30, 0, 15), t(0, 30, 23, 45), t(14, 5, 2, 55),
         t(2, 55, 14, 5), t(7, 0, 7, 59), t(7, 59, 7, 0), t(19, 20, 19, 40), t(19, 40, 19, 20)]
while len(tests) < 205:
    r = random.random()
    h1, m1 = random.randint(0, 23), random.randint(0, 59)
    if r < 0.35:      # anything
        h2, m2 = random.randint(0, 23), random.randint(0, 59)
    elif r < 0.60:    # second time earlier in the day: wraps past midnight
        s = h1 * 60 + m1
        e = random.randint(0, max(0, s - 1))
        h2, m2 = divmod(e, 60)
    elif r < 0.80:    # minutes need a borrow (m2 < m1)
        h2 = random.randint(0, 23)
        m1 = random.randint(1, 59)
        m2 = random.randint(0, m1 - 1)
    elif r < 0.95:    # same hour
        h2, m2 = h1, random.randint(0, 59)
    else:             # same time
        h2, m2 = h1, m1
    x = t(h1, m1, h2, m2)
    if x not in tests:
        tests.append(x)
print(json.dumps(tests))
