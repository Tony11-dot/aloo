import json, random, string
random.seed(1202)
LOW = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
def rcase(c): return c.upper() if random.random() < 0.5 else c
tests = [fmt(list("a")), fmt(list("ab")), fmt(list("abc")), fmt(list("ABC")), fmt(list("aBc")), fmt(list("AbC")),
         fmt(list("cba")), fmt(list("abd")), fmt(list("yza")), fmt(list("zab")), fmt(list("xyz")), fmt(list("XYZ")),
         fmt(list("xYz")), fmt(list("kaBcDxyz")), fmt(list("yzab")), fmt(list("abcabc")), fmt(list("aaabbbccc")),
         fmt(list("abcd")), fmt(list("abcdefg")), fmt(list("AbCdEfG")), fmt(list("aBcxyzXYZ")),
         fmt(list(LOW)), fmt(list(LOW.upper())), fmt([c if i % 2 else c.upper() for i, c in enumerate(LOW)]),
         fmt(list(LOW * 2)), fmt(list("zyxwvutsrqponmlkjihgfedcba")), fmt(list("acegikmoqsuwy")),
         fmt(list(LOW * 76 + "abcd")), fmt(["a"] * 2000), fmt([rcase(c) for c in LOW * 76 + "wxyz"]),
         fmt(list("abc" * 600)), fmt(list("bcd") + list("q" * 1997))]
def segment():
    k = random.random()
    if k < 0.55:  # an ascending run of the alphabet, random case
        s = random.randint(0, 25)
        L = random.randint(1, min(7, 26 - s))
        return [rcase(LOW[s + j]) for j in range(L)]
    if k < 0.65:  # descending run
        s = random.randint(1, 25)
        L = random.randint(2, min(5, s + 1))
        return [rcase(LOW[s - j]) for j in range(L)]
    if k < 0.75:  # near misses
        return [rcase(c) for c in random.choice(["abd", "acd", "aab", "bbc", "yza", "zab", "xzy", "mno"[::-1], "abb"])]
    return [rcase(random.choice(LOW)) for _ in range(random.randint(1, 4))]
while len(tests) < 200:
    r = random.random()
    if r < 0.6:
        target = random.randint(3, 40)
    elif r < 0.85:
        target = random.randint(40, 300)
    elif r < 0.9:
        target = random.randint(1000, 2000)
    else:
        target = random.randint(1, 6)
    a = []
    while len(a) < target:
        a += segment()
    a = a[:target]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
