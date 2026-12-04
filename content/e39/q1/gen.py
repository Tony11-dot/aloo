import json, random
random.seed(3901)
tests = []
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def add(a):
    t = fc(a)
    if t not in tests: tests.append(t)
for s in ["abcbad", "abbac", "abcd", "aaaa", "abacdca", "a", "z", "ab", "aa", "aba", "abba", "abcba", "abccba",
          "abcabc", "aabaa", "abbbbc", "xabcbay", "abcdcba", "abcddcba", "aabb", "baab", "abccbaxyz", "xyzabccba",
          "abcdefg", "aabcc", "abcbxabcbx", "aaabaaa", "abbaabba", "abcdedcbaz", "zabcdedcba", "ababab", "aabbaabb",
          "abcdeedcbf", "cabbac", "abcdcbaabc"]:
    add(list(s))
add(['a'] * 300); add(['a'] * 299); add(['a'] * 150 + ['b'] + ['a'] * 149)
add(list("ab" * 150)); add(list("abc" * 100))
add(list("ab" * 75) + list("ba" * 75))
add(list("abcdefghij" * 15) + list("jihgfedcba" * 15)[:0])
while len(tests) < 205:
    r = random.random()
    k = random.choice([1, 2, 2, 3, 3, 4, 26])
    al = random.sample("abcdefghijklmnopqrstuvwxyz", k)
    if r < 0.4:
        a = [random.choice(al) for _ in range(random.randint(1, 12))]
    elif r < 0.85:
        # planted palindrome (odd or even) inside noise
        m = random.randint(1, 25)
        half = [random.choice(al) for _ in range(m)]
        pal = half + (half[::-1] if random.random() < 0.5 else half[-2::-1] if m > 1 else [])
        if not pal: pal = half
        pre = [random.choice(al) for _ in range(random.randint(0, 20))]
        suf = [random.choice(al) for _ in range(random.randint(0, 20))]
        a = pre + pal + suf
    else:
        a = [random.choice(al) for _ in range(random.choice([60, 120, 300]))]
    add(a[:300])
print(json.dumps(tests))
