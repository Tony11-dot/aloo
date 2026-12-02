import json, random, string
random.seed(2302)
L = string.ascii_lowercase

def from_counts(counts):
    a = [c for c, k in counts.items() for _ in range(k)]
    random.shuffle(a)
    return a

def make(odd_letters, n_letters, max_count):
    letters = random.sample(L, max(n_letters, odd_letters))
    counts = {}
    for i, c in enumerate(letters):
        k = random.randint(1, max_count)
        if (k % 2 == 1) != (i < odd_letters):
            k += 1
        counts[c] = k
    return from_counts(counts)

def case():
    r = random.random()
    if r < 0.5:     # can form a palindrome: zero or one odd letter (the odd one often appears 3, 5, ... times)
        return make(random.choice([0, 1, 1]), random.randint(1, 8), random.choice([2, 4, 7]))
    elif r < 0.85:  # near misses: exactly 2 or 3 odd letters, odd counts often >= 3
        return make(random.choice([2, 2, 3]), random.randint(3, 8), random.choice([3, 5, 7]))
    else:
        return [random.choice(L[:random.randint(1, 26)]) for _ in range(random.randint(1, 40))]

def fmt(cases): return f"{len(cases)}\n" + '\n'.join(f"{len(a)}\n{' '.join(a)}" for a in cases)

hand = [["racecar", "abca"], ["z", "aaabbb", "babac"], ["ab", "dddd"], ["a"], ["aa"], ["ab"], ["aab"], ["abc"], ["aaa"],
        ["aaabbbc"], ["aaabb"], ["aabbccdde"], ["aabbccddef"], [L], [L + L], [L + L + "q"], ["aaaaabbbbbccccc"],
        ["abcabcabc"], ["xyzzyxq", "xyzzyxqr", "qqqqq"], ["mississippi", "tattarrattat", "palindrome"]]
tests = [fmt([list(w) for w in ws]) for ws in hand]
tests.append(fmt([list("ab" * 500), list("abc" * 333 + "c"), list("a" * 999)]))
tests.append(fmt([[random.choice(L) for _ in range(1000)]]))
while len(tests) < 200:
    cases = [case() for _ in range(random.choice([1, 2, 3, 4, 5, 6, 8]))]
    if random.random() < 0.05:
        cases.append(make(random.choice([0, 1, 2]), 26, 60)[:1000])
    s = fmt(cases)
    if s not in tests:
        tests.append(s)
print(json.dumps(tests))
