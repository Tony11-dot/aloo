import json, random
random.seed(105301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(a, b): return f"{len(a)}\n{' '.join(a)}\n{len(b)}\n{' '.join(b)}"
for a, b in [("a","a"),("a","b"),("abcde","ace"),("abc","def"),("abc","abc"),("abc","cba"),("aaaa","aa"),("ab","ba"),("abcbdab","bdcaba"),("zzz","z"),("axbxc","abc"),("abc","xaybzc")]:
    add(fmt(a, b))
add(fmt("a" * 300, "a" * 300)); add(fmt("ab" * 150, "ba" * 150)); add(fmt("a" * 300, "b" * 300))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(4, 30), random.randint(30, 120), random.randint(120, 300) if random.random() < 0.05 else 60])
    m = random.choice([random.randint(1, 8), random.randint(4, 30), random.randint(30, 120), random.randint(120, 300) if random.random() < 0.05 else 60])
    k = random.choice([1, 2, 3, 4, 6, 26])
    al = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    a = ''.join(random.choice(al) for _ in range(n))
    if random.random() < 0.4:
        b = ''.join(ch for ch in a if random.random() < 0.6) or a[0]
        b = ''.join(ch if random.random() < 0.85 else random.choice(al) for ch in b)[:300]
    else:
        b = ''.join(random.choice(al) for _ in range(m))
    add(fmt(a, b))

print(json.dumps(tests))
