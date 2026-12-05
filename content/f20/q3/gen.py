import json, random
random.seed(200301)
def fmt(s): return f"{len(s)}\n{s}"
def isu(w):
    c = sum(ch.isupper() for ch in w); l = sum(ch.islower() for ch in w); d = sum(ch.isdigit() for ch in w)
    return ((c == 1 and l == 4 and d == 1) + (c <= 3 and d == 3)) == 1
def count(s): return sum(isu(s[i:j]) for i in range(len(s)) for j in range(i + 1, len(s) + 1))
tests = [fmt("20AB5DcDabc67"), fmt("ABC123"), fmt("A123a"), fmt("Aaaaa1"), fmt("1aaaaA"), fmt("A1aaa"), fmt("Aaaaa11"), fmt("AAAA123"), fmt("AAA123"), fmt("123"), fmt("12"), fmt("1234"),
  fmt("a1b2c3d4"), fmt("0000"), fmt("xxxxxxxxxxxx"), fmt("aaa123bbb"), fmt("AbcdE1"), fmt("ABCD1234abcd"), fmt("Z9zzzz"), fmt("zzzzZ9")]
tests = list(dict.fromkeys(tests))
zero = 0
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 6, 7, 8, 10, 14, 20, 40, 80])
    alpha = random.choice(['aA1', 'aA1', 'abAB12', 'aaaaaAB1239', 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 'a1', 'A1', 'aaaA1', 'aA123'])
    s = ''.join(random.choice(alpha) for _ in range(n))
    c = count(s)
    if c == 0:
        if zero >= 30: continue
        zero += 1
    t = fmt(s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
