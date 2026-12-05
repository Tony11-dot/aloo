import json, random
random.seed(105201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
def ways(s):
    a, b = 1, (1 if s[0] != '0' else 0)
    for i in range(1, len(s)):
        c = (b if s[i] != '0' else 0) + (a if s[i-1] != '0' and int(s[i-1:i+1]) <= 26 else 0)
        a, b = b, c
    return b
for s in ["1", "0", "6", "10", "12", "26", "27", "20", "30", "100", "226", "06", "111111", "2626", "101", "1" * 30, "2" * 30, "27" * 15, "10" * 15, "120120", "11106", "9" * 30]:
    add(fmt(s))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 15), random.randint(10, 30)])
    w = random.choice([[1, 3, 3, 0, 0, 0, 1, 0, 0, 0], [1, 3, 3, 1, 1, 1, 1, 1, 1, 1], [3, 5, 4, 1, 1, 1, 2, 0, 0, 0], [2, 2, 2, 1, 1, 1, 1, 1, 1, 1]])
    s = ''.join(random.choices('0123456789', weights=w, k=n))
    if s[0] == '0': s = '1' + s[1:]
    if ways(s) == 0 and random.random() < 0.8: continue
    add(fmt(s))

print(json.dumps(tests))
