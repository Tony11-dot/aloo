import json, random, string
random.seed(10202)
LOW, UP = string.ascii_lowercase, string.ascii_uppercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
def mixcase(c): return c.upper() if random.random() < 0.5 else c.lower()

def sorted_letters(n, alpha=LOW):
    return [mixcase(c) for c in sorted(random.choice(alpha) for _ in range(n))]

tests = [fmt(list("aBbCz")), fmt(list("AcBd")), fmt(list("Za")), fmt(['a']), fmt(['Q']), fmt(list("aA")), fmt(list("Aa")),
         fmt(list("ab")), fmt(list("ba")), fmt(list("aB")), fmt(list("Ba")), fmt(list("AB")), fmt(list("BA")),
         fmt(list("zZzZ")), fmt(list("abcdefghijklmnopqrstuvwxyz")), fmt(list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")),
         fmt(list("aBcDeFgHiJkLmNoPqRsTuVwXyZ")), fmt(list("AbCdEfGhIjKlMnOpQrStUvWxYz")),
         fmt(list("zyxwvutsrqponmlkjihgfedcba")), fmt(list("abcdefghijklmnopqrstuvwxyZY")), fmt(list("aaaaaB")),
         fmt(list("BBBBBa")), fmt(list("mMnNoOpP")), fmt(list("mMnNoOpPa")), fmt(['a'] * 500 + ['A'] * 500),
         fmt(['z'] * 999 + ['y']), fmt(sorted_letters(1000)), fmt(list("Hello")), fmt(list("Almost")), fmt(list("BiLLy"))]
while len(tests) < 205:
    r = random.random()
    n = random.choice([random.randint(2, 8), random.randint(5, 30), random.randint(20, 150)])
    if random.random() < 0.05:
        n = random.randint(500, 1000)
    a = sorted_letters(n, LOW if random.random() < 0.7 else LOW[:random.randint(1, 6)])
    if r < 0.20:
        pass                                     # sorted
    elif r < 0.70:                               # break the order once at a random place
        spots = [i for i in range(1, n) if a[i - 1].lower() != 'a']
        if spots:
            i = random.choice(spots)
            a[i] = mixcase(random.choice(LOW[:LOW.index(a[i - 1].lower())]))
    elif r < 0.85:                               # a second, later break as well
        for _ in range(2):
            i = random.randint(1, n - 1)
            a[i] = mixcase(random.choice(LOW))
    else:                                        # swap two letters
        i, j = random.randrange(n), random.randrange(n)
        a[i], a[j] = a[j], a[i]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
