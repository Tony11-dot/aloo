import json, random
random.seed(140401)
def fmt(a, b): return f"{len(a)} {len(b)}\n{a}\n{b}"
tests = [fmt("elf", "leafish"), fmt("hello", "world"), fmt("aab", "ab"), fmt("aab", "abac"), fmt("a", "a"), fmt("a", "b"), fmt("a", "ba"), fmt("ab", "a"),
  fmt("abc", "cba"), fmt("abc", "cbad"), fmt("aaa", "aa"), fmt("aaa", "aaa"), fmt("aaa", "aaaa"), fmt("abcdefghijklmnopqrstuvwxyz", "zyxwvutsrqponmlkjihgfedcba"),
  fmt("abcdefghijklmnopqrstuvwxyz", "abcdefghijklmnopqrstuvwxy"), fmt("z", "abcdefghijklmnopqrstuvwxyz"), fmt("hello", "hell"), fmt("hello", "helo"), fmt("hello", "ollehh"),
  fmt("zz", "azbz"), fmt("zz", "azbc"), fmt("ba", "ab")]
tests = list(dict.fromkeys(tests))
from collections import Counter
def contained(a, b):
    ca, cb = Counter(a), Counter(b)
    return all(cb[ch] >= v for ch, v in ca.items())
trues = sum(1 for t in tests if contained(*t.split("\n")[1:3]))
while len(tests) < 210:
    k = random.choice([1, 2, 3, 5, 8, 12, 20, 40, 60])
    alpha = random.choice(["ab", "abc", "abcde", "abcdefghij", "abcdefghijklmnopqrstuvwxyz"])
    a = ''.join(random.choice(alpha) for _ in range(k))
    r = random.random()
    extra = ''.join(random.choice(alpha) for _ in range(random.randint(0, 20)))
    if r < 0.4:   # contained: shuffle of a plus extra letters
        b = list(a + extra); random.shuffle(b); b = ''.join(b)
    elif r < 0.75:  # one letter short, or one wrong
        b = list(a + extra)
        if b: b.pop(random.randrange(len(b)))
        random.shuffle(b); b = ''.join(b)
        if random.random() < 0.3: b += random.choice(alpha)
    else:
        b = ''.join(random.choice(alpha) for _ in range(random.randint(1, 70)))
    if not b or len(b) > 80: continue
    ok = contained(a, b)
    if ok and trues >= 0.2 * len(tests): continue
    t = fmt(a, b)
    if t not in tests:
        tests.append(t)
        trues += ok
print(json.dumps(tests))
