import json, random
random.seed(103601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["d", "u", "s", "du", "ud", "uud", "ddu", "dduu", "dduuu", "sss", "uuudd", "dudud", "ddddd", "ududu"]:
    add(fmt(s))
add(fmt("d" * 1000)); add(fmt("u" * 1000)); add(fmt("du" * 500))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    w = random.choice([(5, 2, 1), (4, 2, 3), (3, 2, 2), (6, 1, 3)])
    add(fmt(''.join(random.choices('dus', weights=w, k=n))))

print(json.dumps(tests))
