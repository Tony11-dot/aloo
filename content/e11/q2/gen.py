import json, random, string
random.seed(11202)
L = string.ascii_lowercase
def fmt(a): return f"{len(a)}\n{' '.join(a)}"

def from_runs(lengths):
    a, prev = [], None
    for k in lengths:
        c = random.choice([x for x in L if x != prev])
        a += [c] * k
        prev = c
    return a

tests = [fmt(list("aaabcc")), fmt(['z'] * 12), fmt(list("xyyx")), fmt(['q']), fmt(list("ab")), fmt(list("aa")),
         fmt(list(L)), fmt(['a'] * 9), fmt(['a'] * 10), fmt(['a'] * 11), fmt(['a'] * 99), fmt(['a'] * 100),
         fmt(['a'] * 101), fmt(['a'] * 999), fmt(['a'] * 1000), fmt(['a'] * 2000), fmt(['a'] * 1999 + ['b']),
         fmt(['b'] + ['a'] * 1999), fmt(list("ab" * 1000)), fmt(list("aabb" * 500)), fmt(from_runs([10, 1, 10, 1, 10])),
         fmt(from_runs([100, 100, 1, 9, 10])), fmt(from_runs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])),
         fmt(list("abba")), fmt(list("abcabc")), fmt(list("aabcccccaaa"))]
while len(tests) < 200:
    r = random.random()
    runs = random.randint(1, 30)
    if r < 0.30:      # mostly short runs, many of length 1
        lengths = [random.choice([1, 1, 1, 2, 3]) for _ in range(runs)]
    elif r < 0.55:    # one-digit counts
        lengths = [random.randint(1, 9) for _ in range(runs)]
    elif r < 0.80:    # two-digit counts, exact boundaries included
        lengths = [random.choice([1, 9, 10, 11, random.randint(2, 40), random.randint(10, 99)]) for _ in range(runs)]
    else:             # a few long runs (three and four digits)
        lengths = [random.choice([1, 10, 99, 100, random.randint(100, 400), random.randint(2, 20)]) for _ in range(random.randint(1, 8))]
    while sum(lengths) > 2000:
        lengths.pop()
    if lengths:
        t = fmt(from_runs(lengths))
        if t not in tests: tests.append(t)
print(json.dumps(tests))
