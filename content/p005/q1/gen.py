import json, random
random.seed(100501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["abbaca", "xyyx", "a", "aa", "ab", "aaa", "aaaa", "abba", "abccba", "abcddcba", "abcdef", "aabbcc", "abab", "azxxzy", "mississippi", "baab", "bbaabb", "abbbaaac", "cabbac", "abcabc"]:
    add(fmt(s))
add(fmt('a' * 1999)); add(fmt('a' * 2000)); add(fmt('ab' * 1000)); add(fmt('ab' * 500 + 'ba' * 500))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 30), random.randint(30, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    k = random.choice([1, 2, 2, 3, 3, 4, 26])
    al = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    r = random.random()
    if r < 0.6:
        s = [random.choice(al) for _ in range(n)]
    else:
        # build nested palindromic-ish structure that cancels completely or almost
        half = [random.choice(al) for _ in range(n // 2)]
        s = half + half[::-1]
        if n % 2: s.append(random.choice(al))
        for _ in range(random.randint(0, 2)):
            s[random.randrange(len(s))] = random.choice(al)
    add(fmt(s))

print(json.dumps(tests))
