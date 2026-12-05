import json, random
random.seed(101501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["aaa", "abcba", "a", "ab", "aa", "aba", "abba", "abc", "abab", "aabaa", "abcdcba", "racecar", "zzzz", "abcabc", "aabb", "baab", "cabbac", "xyzzyx", "madamimadam", "abacabadabacaba"]:
    add(fmt(s))
add(fmt('a' * 300)); add(fmt('ab' * 150)); add(fmt('abc' * 100)); add(fmt('a' * 150 + 'b' + 'a' * 149))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 120), random.randint(120, 300) if random.random() < 0.1 else 60])
    k = random.choice([1, 2, 2, 3, 4, 26])
    al = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    r = random.random()
    if r < 0.55:
        s = [random.choice(al) for _ in range(n)]
    else:
        s = [random.choice(al) for _ in range(n // 2)]
        s = s + ([random.choice(al)] if n % 2 else []) + s[::-1]
        for _ in range(random.randint(0, 2)):
            s[random.randrange(len(s))] = random.choice(al)
    add(fmt(s))

print(json.dumps(tests))
