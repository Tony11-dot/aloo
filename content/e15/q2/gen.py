import json, random, string
from collections import Counter
random.seed(1502)
LOW = string.ascii_lowercase
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
def answer(s):
    c = Counter(s)
    for ch in s:
        if c[ch] == 1:
            return ch
    return '-'
tests = [fmt("abacb"), fmt("zzyyx"), fmt("aabb"), fmt("q"), fmt("qq"), fmt("ab"), fmt("ba"), fmt("aba"), fmt("abab"),
         fmt("abcabc"), fmt("abcabcd"), fmt("dabcabc"), fmt("zabcabc"), fmt("aabbccddeeffz"), fmt("zaabbccddeeff"),
         fmt(LOW), fmt(LOW[::-1]), fmt(LOW + LOW), fmt(LOW + LOW[:-1]), fmt("a" * 1999 + "b"), fmt("b" + "a" * 1999),
         fmt("a" * 2000), fmt("ab" * 1000), fmt("ab" * 999 + "c" + "ab"), fmt("xyxzz"), fmt("mississippi"),
         fmt("abba"), fmt("abbac"), fmt("cabba"), fmt("yxxzy"), fmt("bab")]
none_count = sum(1 for t in tests if answer(t.split('\n')[1].replace(' ', '')) == '-')
while len(tests) < 200:
    r = random.random()
    if r < 0.55:
        n = random.randint(2, 30)
    elif r < 0.92:
        n = random.randint(30, 300)
    else:
        n = random.randint(300, 2000)
    alpha = random.sample(LOW, random.randint(2, 26))
    s = [random.choice(alpha) for _ in range(n)]
    # make the late letters unique and the early ones repeated, in varied amounts
    uniques = random.sample([c for c in LOW if c not in alpha] or ['-'], k=min(random.randint(0, 3), 26 - len(alpha)))
    for u in uniques:
        if u != '-':
            s.insert(random.randint(0, len(s)), u)
    if random.random() < 0.3:  # everybody repeated
        s = s + s[::-1] if random.random() < 0.5 else s + random.sample(s, len(s))
    s = ''.join(s[:2000])
    a = answer(s)
    if a == '-':
        if none_count >= 26:
            continue
        none_count += 1
    t = fmt(s)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
