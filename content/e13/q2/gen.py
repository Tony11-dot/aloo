import json, random, string
from collections import Counter
random.seed(1302)
LOW = string.ascii_lowercase
def fmt(w1, w2):
    a = list(w1) + ['#'] + list(w2)
    return f"{len(a)}\n{' '.join(a)}"
def shuffled(w):
    a = list(w); random.shuffle(a); return ''.join(a)
def answer(w1, w2):
    c1, c2 = Counter(w1), Counter(w2)
    return sum(abs(c1[c] - c2[c]) for c in LOW)
tests = [fmt("listen", "silent"), fmt("aab", "abb"), fmt("abc", "abcd"), fmt("abc", "xyz"), fmt("a", "a"),
         fmt("a", "b"), fmt("ab", "ba"), fmt("abcd", "abc"), fmt("ad", "bc"), fmt("aabb", "abab"), fmt("aaaa", "a"),
         fmt("a", "aaaa"), fmt("aaab", "abbb"), fmt("abb", "aab"), fmt("zzz", "zzz"), fmt("hello", "world"),
         fmt("anagram", "nagaram"), fmt("anagram", "manager"), fmt("dusty", "study"), fmt("night", "things"),
         fmt(LOW, LOW[::-1]), fmt(LOW, "z"), fmt("a" * 999, "a" * 999), fmt("a" * 999, "b" * 999),
         fmt("a" * 1500, "a" * 498), fmt("ab" * 400, "ba" * 400), fmt("ab" * 400, "a" * 401 + "b" * 399),
         fmt("a" * 1000 + "b", "b" * 997 + "a"), fmt("abc", "bbb"), fmt("mississippi", "misp")]
def word(L, alpha):
    return ''.join(random.choice(alpha) for _ in range(L))
def perturb(w, alpha):
    w2 = list(shuffled(w))
    for _ in range(random.choice([1, 1, 2, 3, random.randint(1, 10)])):
        k = random.random()
        if k < 0.35 and w2:
            w2[random.randrange(len(w2))] = random.choice(alpha)
        elif k < 0.65:
            w2.insert(random.randint(0, len(w2)), random.choice(alpha))
        elif len(w2) > 1:
            w2.pop(random.randrange(len(w2)))
    return ''.join(w2) or random.choice(alpha)
zeros = sum(1 for t in tests if answer(*t.split('\n')[1].replace(' ', '').split('#')) == 0)
while len(tests) < 200:
    r = random.random()
    alpha = LOW[:random.choice([2, 3, 5, 26])]
    if r < 0.6:
        L = random.randint(1, 15)
    elif r < 0.93:
        L = random.randint(15, 150)
    else:
        L = random.randint(150, 900)
    w1 = word(L, alpha)
    k = random.random()
    if k < 0.15:
        w2 = shuffled(w1)
    elif k < 0.8:
        w2 = perturb(w1, alpha)
    else:  # unrelated words
        w2 = word(random.randint(1, max(1, 2 * L)), alpha)
    if random.random() < 0.5:
        w1, w2 = w2, w1
    t = fmt(w1, w2)
    if answer(w1, w2) == 0:
        if zeros >= 40:
            continue
        zeros += 1
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
