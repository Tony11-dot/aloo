import json, random
random.seed(107401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

LOW = 'abcdefghijklmnopqrstuvwxyz'
OTHER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?#*+-=.'
def chars(t): return f"{len(t)}\n{' '.join(t)}"
for t in ['babcbz', 'Ax9x', 'a', 'z', 'Z', 'zzz', 'abcdefghijklmnopqrstuvwxyz', 'aAaA', '12345a']:
    add(chars(t))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(10, 100), random.randint(100, 2000)])
    letters = random.sample(LOW, random.randint(1, 26))
    t = [random.choice(letters) if random.random() < 0.85 else random.choice(OTHER) for _ in range(n)]
    if random.random() < 0.2: t[random.randrange(n)] = 'z'
    add(chars(''.join(t)))

print(json.dumps(tests))
