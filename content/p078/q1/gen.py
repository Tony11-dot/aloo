import json, random
random.seed(107801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

AL = 'abcdefghijklmnopqrstuvwxyz'
def word(lo=1, hi=12): return ''.join(random.choice(AL) for _ in range(random.randint(lo, hi)))
for t in [["babble", "cab", "zz"], ["ab", "ba"], ["a"], ["z", "aa"], ["aaa", "c", "ab"], ["b", "aa", "a"], ["zzzz", "y" * 5]]:
    add(f"{len(t)}\n" + ' '.join(t))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(5, 30), random.randint(30, 100)])
    t = [word() for _ in range(n)]
    if n > 1 and random.random() < 0.3:
        i, j = sorted(random.sample(range(n), 2)); t[j] = ''.join(sorted(t[i], reverse=True))
    add(f"{n}\n" + ' '.join(t))

print(json.dumps(tests))
