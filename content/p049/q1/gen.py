import json, random
random.seed(104901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s, k): return f"{len(s)}\n{' '.join(s)}\n{k}"
for s, k in [("A",0),("A",1),("AB",0),("AB",1),("AAAA",0),("AABABBA",1),("ABAB",2),("ABCD",0),("ABCD",4),("ABCD",3),("AAAAB",1),("BAAAA",1),("ABBB",2),("AABBAABB",2),("ZZZZ",0),("AZAZAZ",3)]:
    add(fmt(s, k))
add(fmt("A" * 2000, 0)); add(fmt("AB" * 1000, 1000)); add(fmt("AB" * 1000, 5)); add(fmt("ABCDEFGHIJKLMNOPQRSTUVWXYZ" * 76, 30))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    kk = random.choice([1, 2, 3, 5, 26])
    al = random.sample('ABCDEFGHIJKLMNOPQRSTUVWXYZ', kk)
    s = ''.join(random.choice(al) for _ in range(n))
    k = random.choice([0, 1, 2, 3, n // 4, n // 2, n, random.randint(0, n)])
    add(fmt(s, min(k, n)))

print(json.dumps(tests))
