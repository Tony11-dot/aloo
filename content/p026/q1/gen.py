import json, random
random.seed(102601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s, t): return f"{len(s)}\n{' '.join(s)}\n{len(t)}\n{' '.join(t)}"
for s, t in [("adobecodebanc","abc"),("aabb","aaa"),("a","a"),("a","b"),("ab","b"),("ab","a"),("aa","aa"),("aa","aaa"),("abc","abc"),("cba","abc"),("abcabc","cc"),("bba","ab"),("abdca","aca"),("xyzzyx","zz"),("aaab","ab"),("baaa","ab"),("ababab","bba"),("abcdef","fa"),("zzzabczzz","abc"),("abcdefghijklmnopqrstuvwxyz","az")]:
    add(fmt(s, t))
add(fmt('a' * 2000, 'a' * 50)); add(fmt('a' * 1999 + 'b', 'ab')); add(fmt('ab' * 1000, 'a' * 25 + 'b' * 25)); add(fmt('a' * 2000, 'b'))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    k = random.choice([1, 2, 3, 4, 6, 26])
    al = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    s = [random.choice(al) for _ in range(n)]
    m = random.randint(1, min(50, max(1, n // random.choice([1, 2, 4, 8]))))
    r = random.random()
    if r < 0.7:
        i = random.randrange(n); j = min(n, i + random.randint(m, 3 * m + 5))
        pool = s[i:j]
        t = [random.choice(pool) for _ in range(m)]
        if random.random() < 0.5:
            t = random.sample(pool, min(m, len(pool)))
    else:
        t = [random.choice(al + ['q']) for _ in range(m)]
    add(fmt(s, t))

print(json.dumps(tests))
