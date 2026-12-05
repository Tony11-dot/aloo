import json, random
random.seed(100401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

L = 'abcdefghijklmnopqrstuvwxyz'
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["abacbd", "zzqq", "a", "aa", "ab", "aab", "baa", "abab", "aabbc", "caabb", "abcabcd", "dabcabc", "aabbccdd", "abcdefghijklmnopqrstuvwxyz", "abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxy", "zyxzyx", "loveleetcode", "leetcode", "xxyyzzw", "wxxyyzz"]:
    add(fmt(s))
add(fmt('a' * 1999 + 'b')); add(fmt('b' + 'a' * 1999)); add(fmt('ab' * 1000))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    k = random.randint(1, 26)
    al = random.sample(L, k)
    r = random.random()
    if r < 0.5:
        s = [random.choice(al) for _ in range(n)]
    else:
        # mostly doubles, a few singles
        s = []
        while len(s) < n:
            c = random.choice(al)
            s += [c] * random.choice([2, 2, 2, 3, 1])
        s = s[:n]
        random.shuffle(s)
    add(fmt(s))

print(json.dumps(tests))
