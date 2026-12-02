import json, random, string
random.seed(2402)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"

def from_runs(lengths):
    a, prev = [], None
    for k in lengths:
        c = random.choice([x for x in L if x != prev])
        a += [c] * k
        prev = c
    return a

hand = ["abbbaac", "xyzw", "qqqqq", "a", "ab", "aa", "aab", "abb", "abbb", "aaab", "abcc", "aabbcc", "abab",
        "aaabbbb", "bbbbaaa", "abababababa", "aaaaabaaaaa", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzy", L, L + L[::-1]]
tests = [fmt(list(s)) for s in hand]
tests.append(fmt(['m'] * 1000))
tests.append(fmt(['a'] * 499 + ['b'] * 501))
tests.append(fmt(list(("ab" * 500))))
tests.append(fmt([random.choice(L) for _ in range(1000)]))
while len(tests) < 200:
    r = random.random()
    runs = random.randint(1, 25)
    lengths = [random.choice([1, 1, 2, 2, 3, random.randint(1, 10)]) for _ in range(runs)]
    if r < 0.3:      # the longest run is the last one
        lengths.append(max(lengths) + random.randint(1, 5))
    elif r < 0.5:    # the longest run is the first one
        lengths.insert(0, max(lengths) + random.randint(1, 5))
    elif r < 0.65:   # several runs share the maximum
        mx = max(lengths)
        for _ in range(random.randint(1, 3)):
            lengths[random.randrange(len(lengths))] = mx
    elif r < 0.75:   # one huge run somewhere in the middle
        lengths.insert(random.randint(0, len(lengths)), random.randint(20, 300))
    a = from_runs(lengths)[:1000]
    if random.random() < 0.15:  # small alphabet chaos
        a = [random.choice(L[:random.randint(1, 3)]) for _ in range(random.randint(1, 60))]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
