import json, random
random.seed(210301)
def fmt(s): return f"{len(s)}\n{s}"
tests = [fmt("aabbcc"), fmt("dcaaaa"), fmt("abcdea"), fmt("a"), fmt(""), fmt("aa"), fmt("ab"), fmt("aab"), fmt("aaab"), fmt("aaabb"), fmt("aaaabbb"), fmt("aaaabbbb"),
  fmt("aabb"), fmt("abab"), fmt("aaabbbccc"), fmt("zzzzyyyxx"), fmt("abcdefghijklmnopqrstuvwxyz"), fmt("a" * 9 + "b" * 8), fmt("a" * 10 + "b" * 8), fmt("a" * 9 + "bcdefghi"), fmt("a" * 10 + "bcdefghi"), fmt("aaabbc"), fmt("aabbbc"), fmt("cbbba"), fmt("bbbbaaaaa")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 31, 50, 100, 300, 800])
    k = random.choice([1, 2, 2, 3, 3, 4, 5, 8, 26])
    letters = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    mode = random.random()
    if mode < 0.4:
        s = ''.join(random.choice(letters) for _ in range(n))
    elif mode < 0.8:
        # one letter holds about half of the string: right at the border of feasibility
        top = letters[0]
        m = (n + 1) // 2 + random.choice([-1, 0, 0, 1])
        m = max(0, min(n, m))
        s = top * m + ''.join(random.choice(letters) for _ in range(n - m))
        s = list(s); random.shuffle(s); s = ''.join(s)
    else:
        w = [random.randint(1, 5) for _ in letters]
        s = ''.join(random.choices(letters, w, k=n))
    from collections import Counter
    feasible = Counter(s).most_common(1)[0][1] <= (len(s) + 1) // 2 if s else True
    if not feasible and random.random() > 0.15: continue
    t = fmt(s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
