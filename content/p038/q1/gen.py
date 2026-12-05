import json, random
random.seed(103801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["a", "aa", "ab", "aaa", "abc", "aabb", "aabbc", "abcabc", "abccccdd", "xyz", "aaaaaaaaab"]:
    add(fmt(s))
add(fmt("a" * 2000)); add(fmt("ab" * 1000)); add(fmt("abcdefghijklmnopqrstuvwxyz"))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    k = random.choice([1, 2, 3, 5, 10, 26])
    al = random.sample('abcdefghijklmnopqrstuvwxyz', k)
    add(fmt(''.join(random.choice(al) for _ in range(n))))

print(json.dumps(tests))
