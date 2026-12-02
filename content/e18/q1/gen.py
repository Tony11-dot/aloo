import json, random
random.seed(1801)
B = 10**9
tests = ["0 0", "0 9", "0 10", "10 10", "11 11", "1 20", "100 120", "0 99", "0 999", "0 1000000", "1 1000000",
         "1000000000 1000000000", "999000000 1000000000", "987654321 987654321", "987654300 987654400",
         "123456789 123457789", "102345678 103345678", "9876 9876", "1023 1023", "1022 1022", "10 99",
         "98 102", "999999 1000001", "5 5", "55 55", "121 121", "1231 1231", "999990000 999999999",
         "9876543 9876543", "9876500 9876600", "1000 1100", "0 1", "2 3", "89 91", "1012 1023", "120 120",
         "123456780 124456780", "500000000 501000000"]
def distinct_digits_number(d):  # a random d-digit number whose digits are distinct
    s = random.sample('0123456789', d)
    if s[0] == '0':
        s[0], s[-1] = s[-1], s[0]
    return int(''.join(s))
while len(tests) < 200:
    r = random.random()
    d = random.choice([1, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8, 9])
    a = random.randint(10 ** (d - 1) if d > 1 else 0, 10 ** d - 1)
    if d >= 4 and random.random() < 0.6:  # start next to a number with distinct digits
        a = max(0, distinct_digits_number(d) - random.randint(0, 50))
    if r < 0.45:
        ln = random.randint(0, 100)
    elif r < 0.75:
        ln = random.randint(100, 5000)
    elif r < 0.93:
        ln = random.randint(5000, 100000)
    else:
        ln = random.randint(100000, 1000000)
    b = min(B, a + ln)
    t = f"{a} {b}"
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
