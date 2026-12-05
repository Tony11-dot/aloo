import json, random
random.seed(190201)
def fmt(s, t): return f"{len(s)}\n{s}\n{len(t)}\n{t}"
def count(s, t):
    from collections import Counter
    ct = Counter(t); L = len(t)
    return sum(1 for i in range(len(s) - L + 1) if Counter(s[i:i + L]) == ct)
tests = [fmt("abcdeabaa", "ab"), fmt("livejumpingveil", "evil"), fmt("abaaba", "aba"), fmt("mostcutedog", "shihtzu"), fmt("a", "a"), fmt("a", "b"), fmt("ab", "ab"), fmt("ab", "ba"),
  fmt("aaaa", "aa"), fmt("aaaa", "aaaa"), fmt("abab", "ab"), fmt("abcabc", "cab"), fmt("zzzzzz", "z"), fmt("abcdef", "abcdef"), fmt("abcdef", "fedcba"), fmt("aabb", "abab"), fmt("xyzxyzxyxy", "xxyyzzxxyy"[:6])]
tests = list(dict.fromkeys(tests))
zeros = sum(1 for t in tests if count(*[l for l in t.split('\n')][1::2]) == 0)
while len(tests) < 210:
    alpha = random.choice(['ab', 'ab', 'abc', 'abc', 'abcd', 'abcdefghijklmnopqrstuvwxyz'])
    ls = random.choice([1, 2, 3, 5, 8, 12, 30, 100, 300])
    lt = random.randint(1, min(ls, random.choice([1, 2, 3, 4, 6, 10, 20])))
    s = ''.join(random.choice(alpha) for _ in range(ls))
    if random.random() < 0.5 and ls >= lt:
        # plant an anagram of t somewhere in s
        t = ''.join(random.choice(alpha) for _ in range(lt))
        p = list(t); random.shuffle(p)
        i = random.randint(0, ls - lt)
        s = s[:i] + ''.join(p) + s[i + lt:]
    else:
        t = ''.join(random.choice(alpha) for _ in range(lt))
    c = count(s, t)
    if c == 0 and zeros >= 40: continue
    if c == 0: zeros += 1
    tt = fmt(s, t)
    if tt not in tests: tests.append(tt)
print(json.dumps(tests))
