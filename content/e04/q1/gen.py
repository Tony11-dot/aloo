import json, random
random.seed(2401)
DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
def leap(y): return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0
def month_len(m, y): return 29 if m == 2 and leap(y) else DAYS[m - 1]
def fmt(d, m, y): return f"{d} {m} {y}"
tests = [fmt(1, 3, 2024), fmt(1, 3, 1900), fmt(14, 2, 2024), fmt(1, 1, 2023), fmt(31, 12, 2023), fmt(31, 12, 2024),
         fmt(29, 2, 2024), fmt(28, 2, 2023), fmt(1, 3, 2023), fmt(1, 3, 2000), fmt(31, 12, 2000), fmt(31, 12, 1900),
         fmt(1, 3, 2100), fmt(1, 3, 2400), fmt(29, 2, 2000), fmt(28, 2, 2100), fmt(1, 1, 1), fmt(31, 12, 1),
         fmt(31, 12, 9999), fmt(31, 12, 9996), fmt(1, 3, 9900), fmt(1, 3, 9600), fmt(29, 2, 4), fmt(1, 3, 100),
         fmt(1, 3, 400), fmt(31, 12, 100), fmt(31, 12, 400), fmt(29, 2, 1600), fmt(1, 3, 1700), fmt(1, 3, 1800),
         fmt(1, 2, 2024), fmt(31, 1, 2024), fmt(15, 6, 1996), fmt(30, 11, 2023), fmt(1, 12, 2024), fmt(31, 8, 2001),
         fmt(30, 9, 2004), fmt(1, 7, 2200), fmt(1, 7, 2000), fmt(29, 2, 9600), fmt(28, 2, 1900), fmt(29, 2, 1904)]
SPECIAL = [100, 200, 300, 400, 800, 1200, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2800, 3000, 3200,
           4000, 5000, 6000, 7000, 8000, 9000, 9200, 9600, 9700, 9800, 9900]
while len(tests) < 200:
    r = random.random()
    if r < 0.35:
        y = random.choice(SPECIAL)
    elif r < 0.6:
        y = random.randrange(4, 10000, 4)
    else:
        y = random.randint(1, 9999)
    m = random.choice([1, 2, 2, 3, 3] + list(range(1, 13)))
    L = month_len(m, y)
    d = random.choice([1, L, L - 1, random.randint(1, L), random.randint(1, L)])
    t = fmt(d, m, y)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
