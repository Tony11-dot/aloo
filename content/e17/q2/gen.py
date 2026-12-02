import json, random, string
random.seed(1702)
AL = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"
words = ["abcabcbb", "tmmzuxt", "qqqq", "a", "ab", "aa", "aba", "abba", "abcba", "dvdf", "pwwkew", "abcadef",
         "abccba", "abcdeafghij", "zyxwz", "aab", "abb", "abcdea", "baab", "xyzzyx", "abcdecfgh",
         AL, AL + "a", "a" + AL, AL + AL[:5], AL[::-1] + AL, AL * 3, AL[:25] + "y", "z" + AL,
         "abcdefghijklmnopqrstuvwxyy", "aabcdefghijklmnopqrstuvwxyz", AL[:13] + AL[:13], "ab" * 20]
tests = [fmt(list(w)) for w in words]
while len(tests) < 200:
    r = random.random()
    if r < 0.3:  # small alphabet, short: lots of repeats and back-jumps
        alpha = AL[:random.randint(2, 6)]
        a = [random.choice(alpha) for _ in range(random.randint(1, 30))]
    elif r < 0.55:  # unique runs (shuffled letter sets) glued together
        a = []
        for _ in range(random.randint(1, 6)):
            a += random.sample(AL, random.randint(1, 26))
    elif r < 0.7:  # "abba"-like traps: an old copy that is already outside the window
        a = []
        for _ in range(random.randint(1, 8)):
            x, y = random.sample(AL, 2)
            mid = random.sample([c for c in AL if c not in (x, y)], random.randint(0, 10))
            a += [x] + mid + [y, y] + mid[::-1] + [x]
    elif r < 0.9:
        alpha = AL[:random.randint(5, 26)]
        a = [random.choice(alpha) for _ in range(random.randint(10, 300))]
    else:
        a = [random.choice(AL) for _ in range(random.randint(300, 3000))]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
