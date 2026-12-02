import json, random, string
random.seed(1802)
UP, LO, DG = string.ascii_uppercase, string.ascii_lowercase, string.digits
SY = ''.join(chr(c) for c in range(33, 127) if not chr(c).isalnum())
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
hand = ["aaa1!", "Passw0rd", "######", "A", "!", "!!!", "Aa1Aa1", "Aa1Aa", "Zz9", "Aa1", "aaaa",
        "Aa1bcdefghijklmnopqr", "Aa1bcdefghijklmnopqrs", "Aa1bcdefghijklmnopqrstuvwxyzABCDEFGHIJKL",
        "AAbb11", "AAAb11", "Abb111", "xxxAb1", "Ab1!!!!", "AAAaaa111", "Abcde0", "Abcde9", "Az0Az0",
        "aZ9aZ9", "12345678", "ABCDEFGH", "abcdefgh", "Ab#$%^&*", "AaBbCcDdEeFfGgHhIiJj1", "aabbaabbaabb",
        "a1A1a1A1a1A1a1A1a1A1", "Zz00Zz00Zz00", "Zz000Zz", "__A_b_9__", "\\\\a\\B1", "''\"A1b", "{|}~Aa0",
        "AAaa00!!", "Aa0Aa0Aa0Aa0Aa0Aa0Aa0", "@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@", "Aa1Aa1Aa1Aa1Aa1Aa1Aa",
        "aB3", "aB3d", "aB3de", "aB3def", "1111111A", "zzZZzzZ9", "Mississippi1", "MiSsIsSiPpI", "9Lives",
        "Q", "q", "7", "Qq", "Q7", "q7"]
tests = [fmt(s) for s in hand]
def make():
    L = random.choice([random.randint(1, 40), random.randint(4, 8), random.randint(18, 22),
                       random.randint(6, 20)])
    classes = [c for c in (UP, LO, DG, SY) if random.random() < 0.75] or [SY]
    s = [random.choice(c) for c in classes][:L]
    while len(s) < L:
        s.append(random.choice(random.choice(classes)))
    random.shuffle(s)
    r = random.random()
    if r < 0.33 and L >= 3:  # a run of 3 or more
        p = random.randint(0, L - 3)
        for i in range(p + 1, p + random.randint(3, min(6, L - p))):
            s[i] = s[p]
    elif r < 0.6 and L >= 2:  # doubles are allowed
        for _ in range(random.randint(1, 3)):
            p = random.randint(0, L - 2)
            s[p + 1] = s[p]
    return ''.join(s)
while len(tests) < 200:
    t = fmt(make())
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
